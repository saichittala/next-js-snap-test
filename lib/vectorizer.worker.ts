/// <reference lib="webworker" />

import ImageTracer from "imagetracerjs";

export interface VectorizerWorkerRequest {
  id: number;
  width: number;
  height: number;
  buffer: ArrayBuffer;
  mode: "color" | "monochrome";
  tracerOptions: Record<string, unknown>;
}

export interface VectorizerWorkerResponse {
  id: number;
  ok: boolean;
  svg?: string;
  error?: string;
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

self.onmessage = (event: MessageEvent<VectorizerWorkerRequest>) => {
  const { id, width, height, buffer, mode, tracerOptions } = event.data;

  try {
    const data = new Uint8ClampedArray(buffer);

    if (mode === "monochrome") {
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const isWhite = a < 128 || lum > 128;
        const val = isWhite ? 255 : 0;
        data[i] = val;
        data[i + 1] = val;
        data[i + 2] = val;
        data[i + 3] = isWhite ? 0 : 255;
      }
    }

    const tracer =
      (ImageTracer as unknown as { default?: typeof ImageTracer }).default ||
      ImageTracer;

    const rawSvg = tracer.imagedataToSVG(
      { width, height, data } as unknown as ImageData,
      tracerOptions
    );

    const svg = cleanSvgOutput(rawSvg, width, height);
    const response: VectorizerWorkerResponse = { id, ok: true, svg };
    self.postMessage(response);
  } catch (err) {
    const response: VectorizerWorkerResponse = {
      id,
      ok: false,
      error: err instanceof Error ? err.message : "Vectorization failed in worker",
    };
    self.postMessage(response);
  }
};
