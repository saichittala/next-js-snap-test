import sharp, { type Metadata, type Sharp } from "sharp";

export type OutputFormat = "jpeg" | "jpg" | "png" | "webp" | "avif";
export type FitMode = "cover" | "contain" | "fill" | "inside" | "outside";
export type EnhanceMode = "full" | "face" | "upscale" | "old_photo" | "denoise" | "deblur";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel Serverless body limit is 4.5 MB)
export const MAX_DIMENSION_PX = 8192;

export const SUPPORTED_INPUT_FORMATS = new Set([
  "jpeg",
  "jpg",
  "png",
  "webp",
  "avif",
  "tiff",
  "gif",
]);

export class ApiValidationError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, code = "INVALID_REQUEST", statusCode = 400) {
    super(message);
    this.name = "ApiValidationError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface ProcessedImageResult {
  buffer: Buffer;
  format: "jpeg" | "png" | "webp" | "avif";
  contentType: string;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  originalFormat: string;
  originalBytes: number;
  outputBytes: number;
  engine: string;
}

const MIME_BY_FORMAT: Record<"jpeg" | "png" | "webp" | "avif", string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

export function normalizeOutputFormat(
  fmt?: string | null,
  fallback: "jpeg" | "png" | "webp" | "avif" = "jpeg"
): "jpeg" | "png" | "webp" | "avif" {
  if (!fmt) return fallback;
  const lower = fmt.trim().toLowerCase();
  if (lower === "jpg" || lower === "jpeg") return "jpeg";
  if (lower === "png") return "png";
  if (lower === "webp") return "webp";
  if (lower === "avif") return "avif";
  throw new ApiValidationError(
    `Unsupported output format "${fmt}". Supported formats: jpg, jpeg, png, webp, avif.`,
    "UNSUPPORTED_FORMAT",
    400
  );
}

export function clampInt(
  value: number | undefined,
  min: number,
  max: number,
  fallback: number
): number {
  if (value === undefined || Number.isNaN(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

async function validateAndInspectInput(buffer: Buffer) {
  if (!buffer || buffer.length === 0) {
    throw new ApiValidationError("Image file is empty.", "EMPTY_FILE", 400);
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new ApiValidationError(
      `File exceeds maximum allowed size of ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`,
      "FILE_TOO_LARGE",
      413
    );
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(buffer).metadata();
  } catch {
    throw new ApiValidationError(
      "Invalid or corrupted image file. Supported formats: PNG, JPG, JPEG, WebP, AVIF, GIF, TIFF.",
      "INVALID_IMAGE",
      400
    );
  }

  const format = (metadata.format || "").toLowerCase();
  if (!SUPPORTED_INPUT_FORMATS.has(format)) {
    throw new ApiValidationError(
      `Unsupported image format "${format || "unknown"}". Supported formats: PNG, JPG, JPEG, WebP, AVIF, GIF, TIFF.`,
      "UNSUPPORTED_FORMAT",
      400
    );
  }

  const width = metadata.width || 0;
  const height = metadata.height || 0;
  if (width <= 0 || height <= 0) {
    throw new ApiValidationError("Could not determine image dimensions.", "INVALID_IMAGE", 400);
  }
  if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
    throw new ApiValidationError(
      `Image dimensions (${width}x${height}) exceed maximum allowed ${MAX_DIMENSION_PX}x${MAX_DIMENSION_PX}.`,
      "DIMENSIONS_TOO_LARGE",
      400
    );
  }

  return { metadata, format, width, height };
}

function inferDefaultOutputFormat(inputFormat: string): "jpeg" | "png" | "webp" | "avif" {
  if (inputFormat === "png") return "png";
  if (inputFormat === "webp") return "webp";
  if (inputFormat === "avif") return "avif";
  return "jpeg";
}

async function encodePipeline(
  pipeline: Sharp,
  format: "jpeg" | "png" | "webp" | "avif",
  quality: number,
  options?: { lossless?: boolean; background?: string }
): Promise<{ buffer: Buffer; width: number; height: number }> {
  let configured = pipeline;

  if (format === "jpeg") {
    configured = configured
      .flatten({ background: options?.background || "#ffffff" })
      .jpeg({ quality, mozjpeg: true });
  } else if (format === "png") {
    configured = configured.png({
      compressionLevel: 9,
      palette: !options?.lossless,
      quality,
    });
  } else if (format === "webp") {
    configured = configured.webp({
      quality,
      lossless: Boolean(options?.lossless),
      effort: 4,
    });
  } else if (format === "avif") {
    configured = configured.avif({
      quality,
      lossless: Boolean(options?.lossless),
      effort: 4,
    });
  }

  const { data, info } = await configured.toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

export async function compressImage(
  inputBuffer: Buffer,
  opts: { quality?: number; format?: string | null; lossless?: boolean }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);
  const outFmt = normalizeOutputFormat(opts.format, inferDefaultOutputFormat(origFmt));
  const quality = clampInt(opts.quality, 1, 100, 80);

  const pipeline = sharp(inputBuffer).rotate();
  const { buffer, width, height } = await encodePipeline(pipeline, outFmt, quality, {
    lossless: opts.lossless,
  });

  return {
    buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width,
    height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: buffer.length,
    engine: "sharp-compress",
  };
}

export async function convertImage(
  inputBuffer: Buffer,
  opts: { format: string; quality?: number; background?: string }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);
  const outFmt = normalizeOutputFormat(opts.format);
  const quality = clampInt(opts.quality, 1, 100, 90);

  const pipeline = sharp(inputBuffer).rotate();
  const { buffer, width, height } = await encodePipeline(pipeline, outFmt, quality, {
    background: opts.background,
  });

  return {
    buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width,
    height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: buffer.length,
    engine: "sharp-convert",
  };
}

export async function resizeImage(
  inputBuffer: Buffer,
  opts: {
    width?: number;
    height?: number;
    fit?: FitMode;
    withoutEnlargement?: boolean;
    format?: string | null;
    quality?: number;
  }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);
  const targetW = opts.width !== undefined ? Math.round(opts.width) : undefined;
  const targetH = opts.height !== undefined ? Math.round(opts.height) : undefined;

  if (!targetW && !targetH) {
    throw new ApiValidationError(
      "At least one of 'width' or 'height' must be provided.",
      "MISSING_DIMENSIONS",
      400
    );
  }
  if ((targetW !== undefined && (targetW < 1 || targetW > MAX_DIMENSION_PX)) ||
      (targetH !== undefined && (targetH < 1 || targetH > MAX_DIMENSION_PX))) {
    throw new ApiValidationError(
      `Target dimensions must be between 1 and ${MAX_DIMENSION_PX} pixels.`,
      "INVALID_DIMENSIONS",
      400
    );
  }

  const validFits = new Set<FitMode>(["cover", "contain", "fill", "inside", "outside"]);
  const fit: FitMode = opts.fit && validFits.has(opts.fit) ? opts.fit : "inside";
  const outFmt = normalizeOutputFormat(opts.format, inferDefaultOutputFormat(origFmt));
  const quality = clampInt(opts.quality, 1, 100, 90);

  const pipeline = sharp(inputBuffer)
    .rotate()
    .resize({
      width: targetW,
      height: targetH,
      fit,
      withoutEnlargement: opts.withoutEnlargement ?? false,
    });

  const { buffer, width, height } = await encodePipeline(pipeline, outFmt, quality);

  return {
    buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width,
    height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: buffer.length,
    engine: "sharp-resize",
  };
}

export async function cropImage(
  inputBuffer: Buffer,
  opts: {
    left: number;
    top: number;
    width: number;
    height: number;
    format?: string | null;
    quality?: number;
  }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);

  const left = Math.round(opts.left);
  const top = Math.round(opts.top);
  const width = Math.round(opts.width);
  const height = Math.round(opts.height);

  if ([left, top, width, height].some((v) => Number.isNaN(v))) {
    throw new ApiValidationError(
      "Crop parameters 'left', 'top', 'width', and 'height' must be valid integers.",
      "INVALID_CROP_PARAMS",
      400
    );
  }
  if (left < 0 || top < 0 || width <= 0 || height <= 0) {
    throw new ApiValidationError(
      "Crop 'left' and 'top' must be >= 0, and 'width' and 'height' must be > 0.",
      "INVALID_CROP_PARAMS",
      400
    );
  }

  // Auto-orient first so crop coordinates match visual orientation
  const orientedBuffer = await sharp(inputBuffer).rotate().toBuffer({ resolveWithObject: true });
  const actualW = orientedBuffer.info.width;
  const actualH = orientedBuffer.info.height;

  if (left + width > actualW || top + height > actualH) {
    throw new ApiValidationError(
      `Crop region (${left},${top} + ${width}x${height}) exceeds image bounds (${actualW}x${actualH}).`,
      "CROP_OUT_OF_BOUNDS",
      400
    );
  }

  const outFmt = normalizeOutputFormat(opts.format, inferDefaultOutputFormat(origFmt));
  const quality = clampInt(opts.quality, 1, 100, 92);

  const pipeline = sharp(orientedBuffer.data).extract({ left, top, width, height });
  const encoded = await encodePipeline(pipeline, outFmt, quality);

  return {
    buffer: encoded.buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width: encoded.width,
    height: encoded.height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: encoded.buffer.length,
    engine: "sharp-crop",
  };
}

export async function rotateImage(
  inputBuffer: Buffer,
  opts: {
    angle?: number;
    flip?: boolean;
    flop?: boolean;
    background?: string;
    format?: string | null;
    quality?: number;
  }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);
  const angle = opts.angle ?? 90;

  if (Number.isNaN(angle) || angle < -360 || angle > 360) {
    throw new ApiValidationError(
      "Rotation 'angle' must be a number between -360 and 360.",
      "INVALID_ANGLE",
      400
    );
  }

  const outFmt = normalizeOutputFormat(opts.format, inferDefaultOutputFormat(origFmt));
  const quality = clampInt(opts.quality, 1, 100, 92);

  let pipeline = sharp(inputBuffer).rotate(); // normalize EXIF orientation first
  const oriented = await pipeline.toBuffer();
  pipeline = sharp(oriented).rotate(angle, {
    background: opts.background || (outFmt === "jpeg" ? "#ffffff" : { r: 0, g: 0, b: 0, alpha: 0 }),
  });

  if (opts.flip) pipeline = pipeline.flip();
  if (opts.flop) pipeline = pipeline.flop();

  const encoded = await encodePipeline(pipeline, outFmt, quality, {
    background: opts.background,
  });

  return {
    buffer: encoded.buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width: encoded.width,
    height: encoded.height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: encoded.buffer.length,
    engine: "sharp-rotate",
  };
}

async function tryExternalAiBackend(
  endpointPath: string,
  inputBuffer: Buffer,
  fields: Record<string, string>
): Promise<Buffer | null> {
  const baseUrl = process.env.SNAPIMG_AI_BACKEND_URL?.trim();
  if (!baseUrl) return null;

  try {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(inputBuffer)]), "image.png");
    for (const [k, v] of Object.entries(fields)) {
      form.append(k, v);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}${endpointPath}`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const json = (await res.json()) as { url?: string };
    if (!json.url) return null;

    const outputUrl = json.url.startsWith("http")
      ? json.url
      : `${baseUrl.replace(/\/$/, "")}${json.url}`;
    const imgRes = await fetch(outputUrl);
    if (!imgRes.ok) return null;
    return Buffer.from(await imgRes.arrayBuffer());
  } catch {
    return null;
  }
}

export async function enhanceImage(
  inputBuffer: Buffer,
  opts: {
    mode?: EnhanceMode;
    scale?: number;
    strength?: number;
    format?: string | null;
    quality?: number;
  }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);
  const mode: EnhanceMode = opts.mode || "full";
  const scale = opts.scale === 4 ? 4 : opts.scale === 1 ? 1 : 2;
  const strength = Math.max(0.1, Math.min(1.0, opts.strength ?? 0.75));
  const outFmt = normalizeOutputFormat(opts.format, "png");
  const quality = clampInt(opts.quality, 1, 100, 92);

  // Try optional self-hosted FastAPI AI backend first if configured
  const aiResult = await tryExternalAiBackend("/api/v1/enhance", inputBuffer, {
    mode,
    scale: String(scale),
    strength: String(strength),
  });

  if (aiResult) {
    const encoded = await encodePipeline(sharp(aiResult), outFmt, quality);
    return {
      buffer: encoded.buffer,
      format: outFmt,
      contentType: MIME_BY_FORMAT[outFmt],
      width: encoded.width,
      height: encoded.height,
      originalWidth: origW,
      originalHeight: origH,
      originalFormat: origFmt,
      originalBytes: inputBuffer.length,
      outputBytes: encoded.buffer.length,
      engine: "ai-backend",
    };
  }

  // Serverless Sharp enhancement pipeline (Lanczos3 upscale + denoise + adaptive sharpen + tone boost)
  let pipeline = sharp(inputBuffer).rotate();

  const maxTargetSide = 4096;
  const targetW = Math.min(maxTargetSide, Math.round(origW * scale));
  const targetH = Math.min(maxTargetSide, Math.round(origH * scale));

  if (scale > 1) {
    pipeline = pipeline.resize(targetW, targetH, {
      kernel: sharp.kernel.lanczos3,
      fit: "inside",
      withoutEnlargement: false,
    });
  }

  if (mode === "denoise" || mode === "old_photo") {
    pipeline = pipeline.median(3);
  }

  if (mode === "full" || mode === "old_photo") {
    pipeline = pipeline
      .normalise({ lower: 1, upper: 99 })
      .modulate({ brightness: 1.02, saturation: 1.08 });
  }

  pipeline = pipeline.sharpen({
    sigma: 0.8 + strength * 0.9,
    m1: 0.8,
    m2: 2.0 + strength * 1.5,
  });

  const encoded = await encodePipeline(pipeline, outFmt, quality, { lossless: outFmt === "png" });

  return {
    buffer: encoded.buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width: encoded.width,
    height: encoded.height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: encoded.buffer.length,
    engine: "sharp-enhance",
  };
}

export async function removeBackgroundImage(
  inputBuffer: Buffer,
  opts: { bgColor?: string; refineEdges?: boolean; format?: string | null; quality?: number }
): Promise<ProcessedImageResult> {
  const { format: origFmt, width: origW, height: origH } = await validateAndInspectInput(inputBuffer);
  const outFmt = normalizeOutputFormat(opts.format, "png");
  if (outFmt === "jpeg" && !opts.bgColor) {
    throw new ApiValidationError(
      "JPEG does not support transparency. Use 'png' or 'webp', or provide 'bg_color'.",
      "INVALID_FORMAT_FOR_ALPHA",
      400
    );
  }
  const quality = clampInt(opts.quality, 1, 100, 92);

  // Try optional self-hosted FastAPI rembg/BiRefNet backend if configured
  const aiResult = await tryExternalAiBackend("/api/v1/remove-bg", inputBuffer, {
    bg_color: opts.bgColor || "transparent",
    refine_edges: String(opts.refineEdges ?? true),
  });

  if (aiResult) {
    const encoded = await encodePipeline(sharp(aiResult), outFmt, quality, {
      background: opts.bgColor,
    });
    return {
      buffer: encoded.buffer,
      format: outFmt,
      contentType: MIME_BY_FORMAT[outFmt],
      width: encoded.width,
      height: encoded.height,
      originalWidth: origW,
      originalHeight: origH,
      originalFormat: origFmt,
      originalBytes: inputBuffer.length,
      outputBytes: encoded.buffer.length,
      engine: "ai-backend",
    };
  }

  // Serverless border-sampled chroma + center-saliency segmentation (ported from lib/client-ai-engine.ts)
  const { data: raw, info } = await sharp(inputBuffer)
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const totalPixels = w * h;

  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let borderCount = 0;

  for (let x = 0; x < w; x++) {
    const topIdx = x * 4;
    const botIdx = ((h - 1) * w + x) * 4;
    bgR += raw[topIdx] + raw[botIdx];
    bgG += raw[topIdx + 1] + raw[botIdx + 1];
    bgB += raw[topIdx + 2] + raw[botIdx + 2];
    borderCount += 2;
  }
  for (let y = 1; y < h - 1; y++) {
    const leftIdx = (y * w) * 4;
    const rightIdx = (y * w + (w - 1)) * 4;
    bgR += raw[leftIdx] + raw[rightIdx];
    bgG += raw[leftIdx + 1] + raw[rightIdx + 1];
    bgB += raw[leftIdx + 2] + raw[rightIdx + 2];
    borderCount += 2;
  }

  bgR /= borderCount;
  bgG /= borderCount;
  bgB /= borderCount;

  const alphaMask = new Float32Array(totalPixels);
  const cx = w / 2;
  const cy = h / 2;
  const maxDist = Math.hypot(cx, cy) || 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const dr = raw[idx] - bgR;
      const dg = raw[idx + 1] - bgG;
      const db = raw[idx + 2] - bgB;
      const colorDist = Math.sqrt(dr * dr + dg * dg + db * db);

      const spatialDist = Math.hypot(x - cx, y - cy) / maxDist;
      const centerBias = Math.max(0, 1 - spatialDist * 0.72);
      const score = colorDist * (0.65 + 0.55 * centerBias);

      if (score < 32) alphaMask[y * w + x] = 0;
      else if (score > 74) alphaMask[y * w + x] = 255;
      else alphaMask[y * w + x] = ((score - 32) / 42) * 255;
    }
  }

  if (opts.refineEdges !== false) {
    const smoothed = new Float32Array(totalPixels);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            sum += alphaMask[(y + ky) * w + (x + kx)];
          }
        }
        smoothed[y * w + x] = sum / 9;
      }
    }
    for (let i = 0; i < totalPixels; i++) {
      raw[i * 4 + 3] = Math.round(smoothed[i]);
    }
  } else {
    for (let i = 0; i < totalPixels; i++) {
      raw[i * 4 + 3] = Math.round(alphaMask[i]);
    }
  }

  const pipeline = sharp(raw, { raw: { width: w, height: h, channels: 4 } });
  const encoded = await encodePipeline(pipeline, outFmt, quality, {
    background: opts.bgColor && opts.bgColor !== "transparent" ? opts.bgColor : undefined,
    lossless: outFmt === "png",
  });

  return {
    buffer: encoded.buffer,
    format: outFmt,
    contentType: MIME_BY_FORMAT[outFmt],
    width: encoded.width,
    height: encoded.height,
    originalWidth: origW,
    originalHeight: origH,
    originalFormat: origFmt,
    originalBytes: inputBuffer.length,
    outputBytes: encoded.buffer.length,
    engine: "sharp-chroma-saliency",
  };
}
