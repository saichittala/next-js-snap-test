/**
 * High-Precision Vectorization Engine
 * Off-thread Web Worker raster-to-SVG vectorization with smart resolution capping,
 * Bézier curve fitting, corner detection, noise reduction, and color layering.
 */

import type {
  VectorizerWorkerRequest,
  VectorizerWorkerResponse,
} from "./vectorizer.worker";

export interface VectorizeOptions {
  mode: "color" | "monochrome";
  colors: number; // 2 to 48
  cornerThreshold: number; // 0 (round/smooth) to 10 (sharp/strict)
  curveFitting: number; // 0.1 (detailed) to 5 (simplified curves)
  noiseFilter: number; // 0 to 50 (pathomit: min pixel cluster size)
  strokeWidth: number; // 0 (pure fills) to 2
  blurRadius: number; // 0 (crisp) to 5 (smooth gradients)
  viewBox: boolean;
  maxDimension: number; // Safe max pixel dimension for tracing (default 960px)
}

export interface VectorizeResult {
  svg: string;
  originalWidth: number;
  originalHeight: number;
  tracedWidth: number;
  tracedHeight: number;
  wasDownscaled: boolean;
  sizeKb: number;
  pathCount: number;
}

export const DEFAULT_VECTOR_OPTIONS: VectorizeOptions = {
  mode: "color",
  colors: 16,
  cornerThreshold: 5,
  curveFitting: 1.0,
  noiseFilter: 4,
  strokeWidth: 0,
  blurRadius: 0,
  viewBox: true,
  maxDimension: 960,
};

let workerJobCounter = 0;

function extractScaledImageData(
  imageSource: HTMLImageElement | ImageData,
  maxDimension: number
): {
  imgData: ImageData;
  originalWidth: number;
  originalHeight: number;
  tracedWidth: number;
  tracedHeight: number;
  wasDownscaled: boolean;
} {
  if (imageSource instanceof HTMLImageElement) {
    const originalWidth = imageSource.naturalWidth || imageSource.width;
    const originalHeight = imageSource.naturalHeight || imageSource.height;
    if (!originalWidth || !originalHeight) {
      throw new Error("Image has zero width or height and cannot be vectorized.");
    }

    const longestSide = Math.max(originalWidth, originalHeight);
    const scaleRatio =
      longestSide > maxDimension ? maxDimension / longestSide : 1;
    const tracedWidth = Math.max(1, Math.round(originalWidth * scaleRatio));
    const tracedHeight = Math.max(1, Math.round(originalHeight * scaleRatio));
    const wasDownscaled = scaleRatio < 1;

    const canvas = document.createElement("canvas");
    canvas.width = tracedWidth;
    canvas.height = tracedHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Could not create 2D canvas context");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(imageSource, 0, 0, tracedWidth, tracedHeight);
    const imgData = ctx.getImageData(0, 0, tracedWidth, tracedHeight);

    return {
      imgData,
      originalWidth,
      originalHeight,
      tracedWidth,
      tracedHeight,
      wasDownscaled,
    };
  }

  const originalWidth = imageSource.width;
  const originalHeight = imageSource.height;
  if (!originalWidth || !originalHeight) {
    throw new Error("ImageData has zero dimensions.");
  }

  const longestSide = Math.max(originalWidth, originalHeight);
  if (longestSide <= maxDimension) {
    return {
      imgData: new ImageData(
        new Uint8ClampedArray(imageSource.data),
        originalWidth,
        originalHeight
      ),
      originalWidth,
      originalHeight,
      tracedWidth: originalWidth,
      tracedHeight: originalHeight,
      wasDownscaled: false,
    };
  }

  const scaleRatio = maxDimension / longestSide;
  const tracedWidth = Math.max(1, Math.round(originalWidth * scaleRatio));
  const tracedHeight = Math.max(1, Math.round(originalHeight * scaleRatio));

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = originalWidth;
  srcCanvas.height = originalHeight;
  const srcCtx = srcCanvas.getContext("2d");
  if (!srcCtx) throw new Error("Could not create 2D canvas context");
  srcCtx.putImageData(imageSource, 0, 0);

  const dstCanvas = document.createElement("canvas");
  dstCanvas.width = tracedWidth;
  dstCanvas.height = tracedHeight;
  const dstCtx = dstCanvas.getContext("2d", { willReadFrequently: true });
  if (!dstCtx) throw new Error("Could not create 2D canvas context");
  dstCtx.imageSmoothingEnabled = true;
  dstCtx.imageSmoothingQuality = "high";
  dstCtx.drawImage(srcCanvas, 0, 0, tracedWidth, tracedHeight);

  return {
    imgData: dstCtx.getImageData(0, 0, tracedWidth, tracedHeight),
    originalWidth,
    originalHeight,
    tracedWidth,
    tracedHeight,
    wasDownscaled: true,
  };
}

function buildTracerOptions(opts: VectorizeOptions): Record<string, unknown> {
  const ltres = Math.max(0.05, (10 - opts.cornerThreshold) * 0.2);
  const qtres = Math.max(0.05, opts.curveFitting * 0.8);
  const numberofcolors =
    opts.mode === "monochrome" ? 2 : Math.min(48, Math.max(2, opts.colors));

  return {
    corsenabled: false,
    ltres,
    qtres,
    pathomit: opts.noiseFilter,
    rightangleenhance: opts.cornerThreshold >= 6,
    colorsampling: 2,
    numberofcolors,
    mincolorratio: 0,
    colorquantcycles: 2,
    layering: 0,
    strokewidth: opts.strokeWidth,
    linefilter: opts.cornerThreshold < 5,
    scale: 1,
    roundcoords: 2,
    viewbox: opts.viewBox,
    desc: false,
    lcpr: 0,
    qcpr: 0,
    blurradius: opts.blurRadius,
    blurdelta: 20,
  };
}

function cleanSvgOutput(svgStr: string, width: number, height: number): string {
  let cleaned = svgStr.trim();
  if (!cleaned.includes("viewBox=")) {
    cleaned = cleaned.replace("<svg", `<svg viewBox="0 0 ${width} ${height}"`);
  }
  if (!cleaned.includes("xmlns=")) {
    cleaned = cleaned.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return cleaned;
}

function runWorkerTrace(
  imgData: ImageData,
  mode: "color" | "monochrome",
  tracerOptions: Record<string, unknown>,
  signal?: AbortSignal
): Promise<string> {
  if (typeof Worker === "undefined") {
    return runFallbackTrace(imgData, mode, tracerOptions);
  }

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Vectorization cancelled", "AbortError"));
      return;
    }

    const jobId = ++workerJobCounter;
    let settled = false;
    let worker: Worker | null = null;

    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      signal?.removeEventListener("abort", onAbort);
      if (worker) {
        worker.terminate();
        worker = null;
      }
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new DOMException("Vectorization cancelled", "AbortError"));
    };

    const timeoutId = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(
        new Error(
          "Vectorization timed out for this image complexity. Try lowering Color Layers or increasing Curve Simplification."
        )
      );
    }, 30000);

    signal?.addEventListener("abort", onAbort, { once: true });

    try {
      worker = new Worker(new URL("./vectorizer.worker.ts", import.meta.url));
    } catch {
      cleanup();
      runFallbackTrace(imgData, mode, tracerOptions).then(resolve, reject);
      return;
    }

    worker.onmessage = (event: MessageEvent<VectorizerWorkerResponse>) => {
      if (settled || event.data.id !== jobId) return;
      settled = true;
      cleanup();
      if (event.data.ok && event.data.svg) {
        resolve(event.data.svg);
      } else {
        reject(new Error(event.data.error || "Vectorization failed."));
      }
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(err.message || "Vectorization worker crashed."));
    };

    const copy = new Uint8ClampedArray(imgData.data);
    const payload: VectorizerWorkerRequest = {
      id: jobId,
      width: imgData.width,
      height: imgData.height,
      buffer: copy.buffer,
      mode,
      tracerOptions,
    };

    worker.postMessage(payload, [copy.buffer]);
  });
}

async function runFallbackTrace(
  imgData: ImageData,
  mode: "color" | "monochrome",
  tracerOptions: Record<string, unknown>
): Promise<string> {
  const ImageTracerModule = await import("imagetracerjs");
  const ImageTracer =
    "default" in ImageTracerModule
      ? (ImageTracerModule as unknown as { default: typeof ImageTracerModule })
          .default
      : ImageTracerModule;

  if (mode === "monochrome") {
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const isWhite = data[i + 3] < 128 || lum > 128;
      const val = isWhite ? 255 : 0;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = isWhite ? 0 : 255;
    }
  }

  const rawSvg = ImageTracer.imagedataToSVG(imgData, tracerOptions);
  return cleanSvgOutput(rawSvg, imgData.width, imgData.height);
}

/**
 * Traces an HTMLImageElement or ImageData into clean, scalable SVG output off the main thread.
 */
export async function vectorizeImage(
  imageSource: HTMLImageElement | ImageData,
  options: Partial<VectorizeOptions> = {},
  signal?: AbortSignal
): Promise<VectorizeResult> {
  const opts: VectorizeOptions = { ...DEFAULT_VECTOR_OPTIONS, ...options };
  const {
    imgData,
    originalWidth,
    originalHeight,
    tracedWidth,
    tracedHeight,
    wasDownscaled,
  } = extractScaledImageData(imageSource, opts.maxDimension);

  const tracerOptions = buildTracerOptions(opts);
  const svg = await runWorkerTrace(imgData, opts.mode, tracerOptions, signal);

  const bytes = new Blob([svg], { type: "image/svg+xml" }).size;
  const pathMatches = svg.match(/<path/g);

  return {
    svg,
    originalWidth,
    originalHeight,
    tracedWidth,
    tracedHeight,
    wasDownscaled,
    sizeKb: Math.round((bytes / 1024) * 10) / 10,
    pathCount: pathMatches ? pathMatches.length : 0,
  };
}
