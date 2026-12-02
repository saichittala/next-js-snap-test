/**
 * Pure TypeScript CSS Filter Solver for HEX Colors
 * Computes a CSS `filter` chain that transforms pure black (#000000)
 * into a target HEX color using Simultaneous Perturbation Stochastic Approximation (SPSA).
 */

export interface SolvedFilterValues {
  invert: number;
  sepia: number;
  saturate: number;
  hueRotate: number;
  brightness: number;
  contrast: number;
}

export interface HexFilterSolution {
  hex: string;
  rgb: [number, number, number];
  filter: string;
  values: SolvedFilterValues;
  loss: number;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned[0] + cleaned[0];
    const g = cleaned[1] + cleaned[1];
    const b = cleaned[2] + cleaned[2];
    return `#${r}${g}${b}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const intVal = parseInt(norm.slice(1), 16);
  return [(intVal >> 16) & 255, (intVal >> 8) & 255, intVal & 255];
}

function clamp255(value: number): number {
  return value > 255 ? 255 : value < 0 ? 0 : value;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h * 100, s * 100, l * 100];
}

class RgbColor {
  r = 0;
  g = 0;
  b = 0;

  constructor(r = 0, g = 0, b = 0) {
    this.r = clamp255(r);
    this.g = clamp255(g);
    this.b = clamp255(b);
  }

  private multiply(matrix: number[]) {
    const nr = clamp255(this.r * matrix[0] + this.g * matrix[1] + this.b * matrix[2]);
    const ng = clamp255(this.r * matrix[3] + this.g * matrix[4] + this.b * matrix[5]);
    const nb = clamp255(this.r * matrix[6] + this.g * matrix[7] + this.b * matrix[8]);
    this.r = nr;
    this.g = ng;
    this.b = nb;
  }

  invert(value = 1) {
    this.r = clamp255((value + (this.r / 255) * (1 - 2 * value)) * 255);
    this.g = clamp255((value + (this.g / 255) * (1 - 2 * value)) * 255);
    this.b = clamp255((value + (this.b / 255) * (1 - 2 * value)) * 255);
  }

  sepia(value = 1) {
    this.multiply([
      0.393 + 0.607 * (1 - value),
      0.769 - 0.769 * (1 - value),
      0.189 - 0.189 * (1 - value),
      0.349 - 0.349 * (1 - value),
      0.686 + 0.314 * (1 - value),
      0.168 - 0.168 * (1 - value),
      0.272 - 0.272 * (1 - value),
      0.534 - 0.534 * (1 - value),
      0.131 + 0.869 * (1 - value),
    ]);
  }

  saturate(value = 1) {
    this.multiply([
      0.213 + 0.787 * value,
      0.715 - 0.715 * value,
      0.072 - 0.072 * value,
      0.213 - 0.213 * value,
      0.715 + 0.285 * value,
      0.072 - 0.072 * value,
      0.213 - 0.213 * value,
      0.715 - 0.715 * value,
      0.072 + 0.928 * value,
    ]);
  }

  hueRotate(angle = 0) {
    const rad = (angle / 180) * Math.PI;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    this.multiply([
      0.213 + cos * 0.787 - sin * 0.213,
      0.715 - cos * 0.715 - sin * 0.715,
      0.072 - cos * 0.072 + sin * 0.928,
      0.213 - cos * 0.213 + sin * 0.143,
      0.715 + cos * 0.285 + sin * 0.14,
      0.072 - cos * 0.072 - sin * 0.283,
      0.213 - cos * 0.213 - sin * 0.787,
      0.715 - cos * 0.715 + sin * 0.715,
      0.072 + cos * 0.928 + sin * 0.072,
    ]);
  }

  brightness(value = 1) {
    this.linear(value, 0);
  }

  contrast(value = 1) {
    this.linear(value, -(0.5 * value) + 0.5);
  }

  private linear(slope = 1, intercept = 0) {
    this.r = clamp255(this.r * slope + intercept * 255);
    this.g = clamp255(this.g * slope + intercept * 255);
    this.b = clamp255(this.b * slope + intercept * 255);
  }
}

function evaluateLoss(
  filters: number[],
  targetRgb: [number, number, number],
  targetHsl: [number, number, number]
): number {
  const color = new RgbColor(0, 0, 0);
  color.invert(filters[0] / 100);
  color.sepia(filters[1] / 100);
  color.saturate(filters[2] / 100);
  color.hueRotate(filters[3] * 3.6);
  color.brightness(filters[4] / 100);
  color.contrast(filters[5] / 100);

  const hsl = rgbToHsl(color.r, color.g, color.b);
  return (
    Math.abs(color.r - targetRgb[0]) +
    Math.abs(color.g - targetRgb[1]) +
    Math.abs(color.b - targetRgb[2]) +
    Math.abs(hsl[0] - targetHsl[0]) +
    Math.abs(hsl[1] - targetHsl[1]) +
    Math.abs(hsl[2] - targetHsl[2])
  );
}

function fixFilterParam(value: number, idx: number): number {
  let max = 100;
  if (idx === 2) max = 7500;
  else if (idx === 4 || idx === 5) max = 200;

  if (idx === 3) {
    if (value > max) value %= max;
    else if (value < 0) value = max + (value % max);
  } else {
    if (value < 0) value = 0;
    else if (value > max) value = max;
  }
  return value;
}

function spsaOptimize(
  A: number,
  a: number[],
  c: number,
  values: number[],
  iters: number,
  targetRgb: [number, number, number],
  targetHsl: [number, number, number]
): { values: number[]; loss: number } {
  const alpha = 1;
  const gamma = 1 / 6;
  let best: number[] | null = null;
  let bestLoss = Infinity;
  const deltas = new Array<number>(6);
  const highArgs = new Array<number>(6);
  const lowArgs = new Array<number>(6);

  for (let k = 0; k < iters; k++) {
    const ck = c / Math.pow(k + 1, gamma);
    for (let i = 0; i < 6; i++) {
      deltas[i] = Math.random() > 0.5 ? 1 : -1;
      highArgs[i] = values[i] + ck * deltas[i];
      lowArgs[i] = values[i] - ck * deltas[i];
    }

    const lossDiff =
      evaluateLoss(highArgs, targetRgb, targetHsl) -
      evaluateLoss(lowArgs, targetRgb, targetHsl);

    for (let i = 0; i < 6; i++) {
      const g = (lossDiff / (2 * ck)) * deltas[i];
      const ak = a[i] / Math.pow(A + k + 1, alpha);
      values[i] = fixFilterParam(values[i] - ak * g, i);
    }

    const loss = evaluateLoss(values, targetRgb, targetHsl);
    if (loss < bestLoss) {
      best = values.slice();
      bestLoss = loss;
    }
  }

  return { values: best ?? values, loss: bestLoss };
}

function solveWide(
  targetRgb: [number, number, number],
  targetHsl: [number, number, number]
) {
  const A = 5;
  const c = 15;
  const a = [60, 180, 18000, 600, 1.2, 1.2];

  let best = { values: [50, 50, 1000, 50, 100, 100], loss: Infinity };
  for (let i = 0; best.loss > 25 && i < 3; i++) {
    const initial = [50, 20, 3750, 50, 100, 100];
    const result = spsaOptimize(A, a, c, initial, 1000, targetRgb, targetHsl);
    if (result.loss < best.loss) {
      best = result;
    }
  }
  return best;
}

function solveNarrow(
  wide: { values: number[]; loss: number },
  targetRgb: [number, number, number],
  targetHsl: [number, number, number]
) {
  const A = wide.loss;
  const c = 2;
  const A1 = A + 1;
  const a = [0.25 * A1, 0.25 * A1, A1, 0.25 * A1, 0.2 * A1, 0.2 * A1];
  return spsaOptimize(A, a, c, wide.values, 500, targetRgb, targetHsl);
}

/**
 * Solves for the CSS `filter` string that turns a pure black (#000000) graphic
 * into the specified target HEX color. Runs multiple fast restarts when needed
 * to ensure a low perceptual loss.
 */
export function solveCssFilterForHex(hexInput: string): HexFilterSolution | null {
  const norm = normalizeHex(hexInput);
  if (!norm) return null;
  const rgb = hexToRgb(norm);
  if (!rgb) return null;

  // Fast exact path for pure black
  if (rgb[0] === 0 && rgb[1] === 0 && rgb[2] === 0) {
    return {
      hex: "#000000",
      rgb,
      filter: "brightness(0) saturate(100%)",
      values: {
        invert: 0,
        sepia: 0,
        saturate: 100,
        hueRotate: 0,
        brightness: 0,
        contrast: 100,
      },
      loss: 0,
    };
  }

  const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);

  let best = solveNarrow(solveWide(rgb, hsl), rgb, hsl);
  // Up to 2 quick extra attempts if loss > 1.5
  for (let attempt = 0; attempt < 2 && best.loss > 1.5; attempt++) {
    const candidate = solveNarrow(solveWide(rgb, hsl), rgb, hsl);
    if (candidate.loss < best.loss) {
      best = candidate;
    }
  }

  const inv = Math.round(best.values[0]);
  const sep = Math.round(best.values[1]);
  const sat = Math.round(best.values[2]);
  const hue = Math.round(best.values[3] * 3.6);
  const bri = Math.round(best.values[4]);
  const con = Math.round(best.values[5]);

  const filter = `invert(${inv}%) sepia(${sep}%) saturate(${sat}%) hue-rotate(${hue}deg) brightness(${bri}%) contrast(${con}%)`;

  return {
    hex: norm,
    rgb,
    filter,
    values: {
      invert: inv,
      sepia: sep,
      saturate: sat,
      hueRotate: hue,
      brightness: bri,
      contrast: con,
    },
    loss: Number(best.loss.toFixed(1)),
  };
}
