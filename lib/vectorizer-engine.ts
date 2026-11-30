/**
 * High-Precision Vectorization Engine
 * Client-side raster-to-SVG vectorization with Bézier curve fitting,
 * corner detection, noise reduction, and color layering.
 */

// Define interface for vectorization options
export interface VectorizeOptions {
  mode: "color" | "monochrome";
  colors: number; // 2 to 64
  cornerThreshold: number; // 0 (round/smooth) to 10 (sharp/strict)
  curveFitting: number; // 0.1 (detailed) to 5 (simplified curves)
  noiseFilter: number; // 0 to 50 (pathomit: min pixel cluster size)
  strokeWidth: number; // 0 (pure fills) to 2
  blurRadius: number; // 0 (crisp) to 5 (smooth gradients)
  viewBox: boolean;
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
};

/**
 * Traces an HTMLImageElement or ImageData into clean, scalable SVG text.
 */
export async function vectorizeImage(
  imageSource: HTMLImageElement | ImageData,
  options: Partial<VectorizeOptions> = {}
): Promise<string> {
  const opts: VectorizeOptions = { ...DEFAULT_VECTOR_OPTIONS, ...options };

  // Dynamically import imagetracerjs to avoid SSR issues
  const ImageTracerModule = await import("imagetracerjs");
  const ImageTracer =
    "default" in ImageTracerModule
      ? (ImageTracerModule as unknown as { default: typeof ImageTracerModule }).default
      : ImageTracerModule;

  let imgData: ImageData;

  if (imageSource instanceof HTMLImageElement) {
    const canvas = document.createElement("canvas");
    canvas.width = imageSource.naturalWidth || imageSource.width;
    canvas.height = imageSource.naturalHeight || imageSource.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Could not create 2D canvas context");
    ctx.drawImage(imageSource, 0, 0);
    imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } else {
    imgData = imageSource;
  }

  // Pre-process for monochrome if selected
  if (opts.mode === "monochrome") {
    const data = imgData.data;
    // Calculate Otsu's or luminance threshold
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      // Luminance
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const isWhite = a < 128 || lum > 128;
      const val = isWhite ? 255 : 0;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = isWhite ? 0 : 255; // transparent background for black silhouette
    }
  }

  // Map user-friendly slider values into ImageTracer parameters
  // ltres: error threshold for linear subsegments (smaller = more linear detail)
  // qtres: error threshold for quadratic spline subsegments (smaller = more curve detail)
  const ltres = Math.max(0.05, (10 - opts.cornerThreshold) * 0.2);
  const qtres = Math.max(0.05, opts.curveFitting * 0.8);
  const pathomit = opts.noiseFilter;
  const numberofcolors = opts.mode === "monochrome" ? 2 : Math.min(64, Math.max(2, opts.colors));
  const strokewidth = opts.strokeWidth;
  const blurradius = opts.blurRadius;

  const tracerOptions = {
    corsenabled: false,
    ltres: ltres,
    qtres: qtres,
    pathomit: pathomit,
    rightangleenhance: opts.cornerThreshold >= 6,
    colorsampling: 2,
    numberofcolors: numberofcolors,
    mincolorratio: 0,
    colorquantcycles: 3,
    layering: 0,
    strokewidth: strokewidth,
    linefilter: opts.cornerThreshold < 5,
    scale: 1,
    roundcoords: 2,
    viewbox: opts.viewBox,
    desc: false,
    lcpr: 0,
    qcpr: 0,
    blurradius: blurradius,
    blurdelta: 20,
  };

  const rawSvg = ImageTracer.imagedataToSVG(imgData, tracerOptions);

  // Clean and optimize SVG output
  return cleanSvgOutput(rawSvg, imgData.width, imgData.height);
}

/**
 * Ensures valid SVG dimensions, viewBox, and clean tags
 */
function cleanSvgOutput(svgStr: string, width: number, height: number): string {
  let cleaned = svgStr.trim();
  // Ensure viewBox
  if (!cleaned.includes("viewBox=")) {
    cleaned = cleaned.replace("<svg", `<svg viewBox="0 0 ${width} ${height}"`);
  }
  // Ensure responsive width/height or proper layout
  if (!cleaned.includes("xmlns=")) {
    cleaned = cleaned.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return cleaned;
}
