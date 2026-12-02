"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { saveAs } from "file-saver";
import {
  SlidersHorizontal,
  UploadCloud,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Image as ImageIcon,
  AlertCircle,
  Pipette,
  Shuffle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Slider } from "@/components/arc/slider/slider";
import { Checkbox } from "@/components/arc/checkbox/checkbox";
import { Accordion } from "@/components/arc/accordion/accordion";
import { ImageCompare } from "@/components/arc/image-compare/image-compare";
import Toast from "@/components/arc/toast/toast";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";
import {
  solveCssFilterForHex,
  normalizeHex,
  type HexFilterSolution,
} from "@/lib/css-filter-solver";

interface FilterState {
  brightness: number;
  contrast: number;
  saturate: number;
  grayscale: number;
  sepia: number;
  hueRotate: number;
  invert: number;
  blur: number;
  opacity: number;
  dropShadowEnabled: boolean;
  shadowX: number;
  shadowY: number;
  shadowBlur: number;
  shadowColor: string;
}

const DEFAULT_FILTERS: FilterState = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  invert: 0,
  blur: 0,
  opacity: 100,
  dropShadowEnabled: false,
  shadowX: 0,
  shadowY: 8,
  shadowBlur: 18,
  shadowColor: "#0f172a",
};

interface FilterPreset {
  id: string;
  label: string;
  values: Partial<FilterState>;
}

const FILTER_PRESETS: FilterPreset[] = [
  { id: "none", label: "Original", values: {} },
  {
    id: "vintage",
    label: "Vintage",
    values: { sepia: 45, contrast: 112, brightness: 104, saturate: 85 },
  },
  {
    id: "noir",
    label: "Noir B&W",
    values: { grayscale: 100, contrast: 135, brightness: 96 },
  },
  {
    id: "vivid",
    label: "Vivid Pop",
    values: { saturate: 155, contrast: 115, brightness: 104 },
  },
  {
    id: "warm",
    label: "Golden",
    values: { sepia: 24, saturate: 128, brightness: 106, hueRotate: 350 },
  },
  {
    id: "cool",
    label: "Arctic",
    values: { hueRotate: 195, saturate: 110, contrast: 108, brightness: 102 },
  },
  {
    id: "faded",
    label: "Faded Film",
    values: { contrast: 84, brightness: 110, saturate: 80, sepia: 15 },
  },
  {
    id: "dreamy",
    label: "Dreamy",
    values: { blur: 2.5, brightness: 110, saturate: 125 },
  },
  {
    id: "invert",
    label: "Invert",
    values: { invert: 100 },
  },
];

type CodeFormat = "css" | "declaration" | "tailwind";
type ViewMode = "filtered" | "compare" | "original";
type ExportFormat = "png" | "jpeg" | "webp";
type ToolMode = "studio" | "hex";

const POPULAR_HEX_SWATCHES = [
  { hex: "#3b82f6", label: "Blue" },
  { hex: "#ef4444", label: "Red" },
  { hex: "#10b981", label: "Emerald" },
  { hex: "#f59e0b", label: "Amber" },
  { hex: "#8b5cf6", label: "Violet" },
  { hex: "#ec4899", label: "Pink" },
  { hex: "#0f172a", label: "Slate" },
  { hex: "#ffffff", label: "White" },
];

function drawHexComparisonCanvas(
  canvas: HTMLCanvasElement,
  fillColor: string,
  cssFilter?: string
) {
  const w = 400;
  const h = 200;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  // Left half: solid color swatch; Right half: crisp vector star icon on white
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(w / 2, 0, w / 2, h);

  ctx.save();
  if (cssFilter) {
    ctx.filter = cssFilter;
  }
  ctx.fillStyle = fillColor;
  ctx.fillRect(0, 0, w / 2, h);

  // Draw crisp star icon in right half
  const cx = w * 0.75;
  const cy = h * 0.5;
  const outerR = 46;
  const innerR = 20;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function createSampleSceneCanvas(): HTMLCanvasElement {
  const w = 960;
  const h = 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, "#1e3a8a");
  sky.addColorStop(0.42, "#3b82f6");
  sky.addColorStop(0.75, "#f97316");
  sky.addColorStop(1, "#fde047");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.65);

  // Sun glow
  const sunGrad = ctx.createRadialGradient(w * 0.72, h * 0.34, 12, w * 0.72, h * 0.34, 190);
  sunGrad.addColorStop(0, "rgba(255, 251, 235, 1)");
  sunGrad.addColorStop(0.28, "rgba(253, 224, 71, 0.85)");
  sunGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h * 0.65);

  // Distant mountain range
  ctx.fillStyle = "#4338ca";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.58);
  ctx.lineTo(w * 0.16, h * 0.38);
  ctx.lineTo(w * 0.34, h * 0.5);
  ctx.lineTo(w * 0.54, h * 0.31);
  ctx.lineTo(w * 0.74, h * 0.48);
  ctx.lineTo(w * 0.9, h * 0.36);
  ctx.lineTo(w, h * 0.45);
  ctx.lineTo(w, h * 0.65);
  ctx.lineTo(0, h * 0.65);
  ctx.closePath();
  ctx.fill();

  // Midground mountain range
  const ridgeGrad = ctx.createLinearGradient(0, h * 0.38, 0, h * 0.66);
  ridgeGrad.addColorStop(0, "#312e81");
  ridgeGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = ridgeGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.64);
  ctx.lineTo(w * 0.12, h * 0.47);
  ctx.lineTo(w * 0.28, h * 0.57);
  ctx.lineTo(w * 0.44, h * 0.42);
  ctx.lineTo(w * 0.64, h * 0.56);
  ctx.lineTo(w * 0.83, h * 0.44);
  ctx.lineTo(w, h * 0.55);
  ctx.lineTo(w, h * 0.66);
  ctx.lineTo(0, h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Lake water reflection
  const lake = ctx.createLinearGradient(0, h * 0.65, 0, h);
  lake.addColorStop(0, "#fb923c");
  lake.addColorStop(0.35, "#3b82f6");
  lake.addColorStop(1, "#0f172a");
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  // Sun reflection ripples
  ctx.fillStyle = "rgba(254, 240, 138, 0.55)";
  for (let i = 0; i < 11; i++) {
    const ry = h * 0.67 + i * 18;
    const rw = Math.max(24, 150 - i * 10);
    ctx.fillRect(w * 0.72 - rw / 2 + (i % 2 === 0 ? 6 : -6), ry, rw, 5);
  }

  // Foreground botanical silhouettes & vibrant color swatches
  ctx.fillStyle = "#064e3b";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.76);
  ctx.quadraticCurveTo(w * 0.18, h * 0.82, w * 0.36, h);
  ctx.closePath();
  ctx.fill();

  // Pine silhouettes on left shore
  const drawPine = (px: number, baseY: number, scale: number) => {
    ctx.fillStyle = "#022c22";
    for (let tier = 0; tier < 3; tier++) {
      const ty = baseY - tier * 26 * scale;
      const tw = (38 - tier * 8) * scale;
      const th = 36 * scale;
      ctx.beginPath();
      ctx.moveTo(px, ty - th);
      ctx.lineTo(px + tw, ty);
      ctx.lineTo(px - tw, ty);
      ctx.closePath();
      ctx.fill();
    }
  };
  drawPine(w * 0.08, h * 0.79, 1.25);
  drawPine(w * 0.16, h * 0.83, 1.0);
  drawPine(w * 0.24, h * 0.88, 0.82);

  // Subtle color calibration chips in bottom-right for filter inspection
  const swatches = ["#ef4444", "#f59e0b", "#10b981", "#06b6d4", "#8b5cf6", "#ec4899"];
  swatches.forEach((hex, idx) => {
    const sx = w - 32 - (swatches.length - 1 - idx) * 28;
    const sy = h - 32;
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(sx, sy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  return canvas;
}

function buildFilterList(filters: FilterState, includeDefaults: boolean): string[] {
  const parts: string[] = [];
  if (includeDefaults || filters.brightness !== 100) parts.push(`brightness(${filters.brightness}%)`);
  if (includeDefaults || filters.contrast !== 100) parts.push(`contrast(${filters.contrast}%)`);
  if (includeDefaults || filters.saturate !== 100) parts.push(`saturate(${filters.saturate}%)`);
  if (includeDefaults || filters.grayscale !== 0) parts.push(`grayscale(${filters.grayscale}%)`);
  if (includeDefaults || filters.sepia !== 0) parts.push(`sepia(${filters.sepia}%)`);
  if (includeDefaults || filters.hueRotate !== 0) parts.push(`hue-rotate(${filters.hueRotate}deg)`);
  if (includeDefaults || filters.invert !== 0) parts.push(`invert(${filters.invert}%)`);
  if (includeDefaults || filters.blur !== 0) parts.push(`blur(${filters.blur}px)`);
  if (includeDefaults || filters.opacity !== 100) parts.push(`opacity(${filters.opacity}%)`);
  if (filters.dropShadowEnabled) {
    parts.push(
      `drop-shadow(${filters.shadowX}px ${filters.shadowY}px ${filters.shadowBlur}px ${filters.shadowColor})`
    );
  }
  return parts;
}

function buildTailwindSnippet(filters: FilterState): string {
  const classes: string[] = [];
  if (filters.brightness !== 100) classes.push(`brightness-[${filters.brightness}%]`);
  if (filters.contrast !== 100) classes.push(`contrast-[${filters.contrast}%]`);
  if (filters.saturate !== 100) classes.push(`saturate-[${filters.saturate}%]`);
  if (filters.grayscale !== 0) classes.push(`grayscale-[${filters.grayscale}%]`);
  if (filters.sepia !== 0) classes.push(`sepia-[${filters.sepia}%]`);
  if (filters.hueRotate !== 0) classes.push(`hue-rotate-[${filters.hueRotate}deg]`);
  if (filters.invert !== 0) classes.push(`invert-[${filters.invert}%]`);
  if (filters.blur !== 0) classes.push(`blur-[${filters.blur}px]`);
  if (filters.opacity !== 100) classes.push(`opacity-[${filters.opacity}%]`);
  if (filters.dropShadowEnabled) {
    classes.push(
      `drop-shadow-[${filters.shadowX}px_${filters.shadowY}px_${filters.shadowBlur}px_${filters.shadowColor}]`
    );
  }
  return classes.length > 0 ? classes.join(" ") : "filter-none";
}

function renderFilteredToCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  cssFilter: string,
  filters: FilterState
) {
  const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const h = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (!w || !h) return;

  targetCanvas.width = w;
  targetCanvas.height = h;
  const ctx = targetCanvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  ctx.save();

  const supportsCanvasFilter = typeof ctx.filter === "string";
  if (supportsCanvasFilter) {
    ctx.filter = cssFilter;
    ctx.drawImage(source, 0, 0, w, h);
    ctx.restore();
    return;
  }

  // Fallback pixel approximation if CanvasRenderingContext2D.filter is unavailable
  ctx.drawImage(source, 0, 0, w, h);
  ctx.restore();
  if (cssFilter === "none") return;

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const bright = filters.brightness / 100;
  const cont = filters.contrast / 100;
  const sat = filters.saturate / 100;
  const gray = filters.grayscale / 100;
  const sep = filters.sepia / 100;
  const inv = filters.invert / 100;
  const alphaMul = filters.opacity / 100;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] * bright;
    let g = data[i + 1] * bright;
    let b = data[i + 2] * bright;

    r = (r - 128) * cont + 128;
    g = (g - 128) * cont + 128;
    b = (b - 128) * cont + 128;

    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = lum + (r - lum) * sat;
    g = lum + (g - lum) * sat;
    b = lum + (b - lum) * sat;

    if (gray > 0) {
      const gl = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = r * (1 - gray) + gl * gray;
      g = g * (1 - gray) + gl * gray;
      b = b * (1 - gray) + gl * gray;
    }

    if (sep > 0) {
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      r = r * (1 - sep) + sr * sep;
      g = g * (1 - sep) + sg * sep;
      b = b * (1 - sep) + sb * sep;
    }

    if (inv > 0) {
      r = r * (1 - inv) + (255 - r) * inv;
      g = g * (1 - inv) + (255 - g) * inv;
      b = b * (1 - inv) + (255 - b) * inv;
    }

    data[i] = Math.min(255, Math.max(0, r));
    data[i + 1] = Math.min(255, Math.max(0, g));
    data[i + 2] = Math.min(255, Math.max(0, b));
    data[i + 3] = Math.min(255, Math.max(0, data[i + 3] * alphaMul));
  }
  ctx.putImageData(imgData, 0, 0);
}

export default function CssFilterGeneratorClient() {
  const [toolMode, setToolMode] = useState<ToolMode>("studio");
  const [hexInput, setHexInput] = useState<string>("#3b82f6");
  const [hexSolveTick, setHexSolveTick] = useState<number>(0);
  const [hexSolution, setHexSolution] = useState<HexFilterSolution | null>(null);
  const [hexCodeFormat, setHexCodeFormat] = useState<CodeFormat>("css");
  const [hexCopied, setHexCopied] = useState<boolean>(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activePreset, setActivePreset] = useState<string>("none");
  const [includeDefaults, setIncludeDefaults] = useState<boolean>(false);
  const [codeFormat, setCodeFormat] = useState<CodeFormat>("css");
  const [viewMode, setViewMode] = useState<ViewMode>("filtered");
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
  const [copied, setCopied] = useState<boolean>(false);
  const [toastState, setToastState] = useState<{
    open: boolean;
    title: string;
    description: string;
  }>({ open: false, title: "", description: "" });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);

  const [customFile, setCustomFile] = useState<File | null>(null);
  const [customImg, setCustomImg] = useState<HTMLImageElement | null>(null);
  const [sampleReady, setSampleReady] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<{ w: number; h: number }>({ w: 960, h: 640 });
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [filteredUrl, setFilteredUrl] = useState<string>("");
  const [handoffFiles, setHandoffFiles] = useState<Array<{ blob: Blob; name: string }>>([]);

  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const hexTargetCanvasRef = useRef<HTMLCanvasElement>(null);
  const hexFilteredCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize built-in sample scene on mount asynchronously
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const sample = createSampleSceneCanvas();
      sampleCanvasRef.current = sample;
      setOriginalUrl(sample.toDataURL("image/png"));
      setSampleReady(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleFileSelect = useCallback((selected: File) => {
    if (!selected.type.startsWith("image/") && !selected.name.toLowerCase().endsWith(".svg")) {
      setErrorMessage("Please upload a valid image file (JPG, PNG, WebP, GIF, or SVG).");
      return;
    }
    setErrorMessage(null);
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setCustomFile(selected);
      setCustomImg(img);
      setDimensions({
        w: img.naturalWidth || 960,
        h: img.naturalHeight || 640,
      });

      const origCanvas = document.createElement("canvas");
      origCanvas.width = img.naturalWidth || 960;
      origCanvas.height = img.naturalHeight || 640;
      origCanvas.getContext("2d")?.drawImage(img, 0, 0, origCanvas.width, origCanvas.height);
      setOriginalUrl(origCanvas.toDataURL("image/png"));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setErrorMessage("Could not load that image. Please try another PNG, JPG, or WebP file.");
    };
    img.src = url;
  }, []);

  useEffect(() => {
    consumeWorkflowImages("cssfilter").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        handleFileSelect(res.files[0]);
      }
    });
  }, [handleFileSelect]);

  const filterList = useMemo(() => buildFilterList(filters, includeDefaults), [filters, includeDefaults]);
  const cssFilterExpression = useMemo(
    () => (filterList.length > 0 ? filterList.join(" ") : "none"),
    [filterList]
  );

  // Always compute active expression (without forced defaults) for rendering
  const activeRenderFilter = useMemo(() => {
    const list = buildFilterList(filters, false);
    return list.length > 0 ? list.join(" ") : "none";
  }, [filters]);

  const generatedCode = useMemo(() => {
    if (codeFormat === "tailwind") {
      return buildTailwindSnippet(filters);
    }
    if (codeFormat === "declaration") {
      return `filter: ${cssFilterExpression};`;
    }
    return `.filtered-image {\n  -webkit-filter: ${cssFilterExpression};\n  filter: ${cssFilterExpression};\n}`;
  }, [codeFormat, cssFilterExpression, filters]);

  // Render preview canvas whenever source or filters change
  useEffect(() => {
    const source = customImg ?? sampleCanvasRef.current;
    if (!source || !sampleReady) return;

    const target = previewCanvasRef.current ?? document.createElement("canvas");
    const filterToDraw = viewMode === "original" ? "none" : activeRenderFilter;
    renderFilteredToCanvas(source, target, filterToDraw, filters);

    if (viewMode === "compare") {
      const rafId = requestAnimationFrame(() => {
        const compareCanvas = document.createElement("canvas");
        renderFilteredToCanvas(source, compareCanvas, activeRenderFilter, filters);
        setFilteredUrl(compareCanvas.toDataURL("image/png"));
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [customImg, sampleReady, activeRenderFilter, filters, viewMode]);

  // Keep workflow handoff blob fresh for user-uploaded or filtered images
  useEffect(() => {
    const source = customImg ?? sampleCanvasRef.current;
    if (!source || !sampleReady) return;
    const offscreen = document.createElement("canvas");
    renderFilteredToCanvas(source, offscreen, activeRenderFilter, filters);
    offscreen.toBlob((blob) => {
      if (!blob) return;
      const baseName = customFile ? customFile.name.replace(/\.[^.]+$/, "") : "sample-filtered";
      setHandoffFiles([{ blob, name: `${baseName}-filtered.png` }]);
    }, "image/png");
  }, [customImg, customFile, sampleReady, activeRenderFilter, filters]);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setActivePreset("custom");
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (preset: FilterPreset) => {
    setActivePreset(preset.id);
    setFilters({ ...DEFAULT_FILTERS, ...preset.values });
  };

  const handleResetFilters = () => {
    setActivePreset("none");
    setFilters(DEFAULT_FILTERS);
  };

  const handleUseSample = () => {
    setCustomFile(null);
    setCustomImg(null);
    setDimensions({ w: 960, h: 640 });
    if (sampleCanvasRef.current) {
      setOriginalUrl(sampleCanvasRef.current.toDataURL("image/png"));
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setToastState({
        open: true,
        title: "CSS Filter Copied",
        description:
          codeFormat === "tailwind"
            ? "Tailwind filter utilities copied to clipboard."
            : "CSS filter snippet copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMessage("Clipboard access was denied. Please copy the CSS code manually from the box.");
    }
  };

  const handleDownloadImage = () => {
    const source = customImg ?? sampleCanvasRef.current;
    if (!source) return;
    const offscreen = document.createElement("canvas");
    renderFilteredToCanvas(source, offscreen, activeRenderFilter, filters);
    const mime =
      exportFormat === "jpeg"
        ? "image/jpeg"
        : exportFormat === "webp"
          ? "image/webp"
          : "image/png";
    const ext = exportFormat === "jpeg" ? "jpg" : exportFormat;
    const baseName = customFile ? customFile.name.replace(/\.[^.]+$/, "") : "css-filter-preview";
    offscreen.toBlob(
      (blob) => {
        if (blob) {
          saveAs(blob, `${baseName}-filtered.${ext}`);
          setToastState({
            open: true,
            title: "Filtered Image Exported",
            description: `Saved ${baseName}-filtered.${ext} (${dimensions.w} × ${dimensions.h} px).`,
          });
        }
      },
      mime,
      0.92
    );
  };

  // Solve HEX -> CSS filter asynchronously on client so SSR/render stays pure
  useEffect(() => {
    const normalized = normalizeHex(hexInput);
    if (!normalized) return;
    const rafId = requestAnimationFrame(() => {
      const solved = solveCssFilterForHex(normalized);
      if (solved) {
        setHexSolution(solved);
        if (hexTargetCanvasRef.current) {
          drawHexComparisonCanvas(hexTargetCanvasRef.current, solved.hex);
        }
        if (hexFilteredCanvasRef.current) {
          drawHexComparisonCanvas(hexFilteredCanvasRef.current, "#000000", solved.filter);
        }
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [hexInput, hexSolveTick, toolMode]);

  const hexGeneratedCode = useMemo(() => {
    if (!hexSolution) return "";
    if (hexCodeFormat === "tailwind") {
      return `[filter:${hexSolution.filter.replace(/\s+/g, "_")}]`;
    }
    if (hexCodeFormat === "declaration") {
      return `filter: ${hexSolution.filter};`;
    }
    return `.recolored-icon {\n  filter: ${hexSolution.filter};\n}`;
  }, [hexCodeFormat, hexSolution]);

  const handleCopyHexCode = async () => {
    if (!hexGeneratedCode) return;
    try {
      await navigator.clipboard.writeText(hexGeneratedCode);
      setHexCopied(true);
      setToastState({
        open: true,
        title: "HEX CSS Filter Copied",
        description: `Copied CSS filter for ${hexSolution?.hex ?? hexInput}.`,
      });
      setTimeout(() => setHexCopied(false), 1800);
    } catch {
      setErrorMessage("Clipboard access was denied. Please copy the CSS code manually from the box.");
    }
  };

  const handleRandomHex = () => {
    const rand = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0");
    setHexInput(`#${rand}`);
  };

  const activeFilterCount = buildFilterList(filters, false).length;

  const normalizedPickerHex = normalizeHex(hexInput) ?? "#3b82f6";

  return (
    <div className="tool-workspace">
      <div className="flex-row-between flex-wrap-gap">
        <SegmentedControl
          value={toolMode}
          onValueChange={(val) => setToolMode(val as ToolMode)}
          options={[
            { value: "studio", label: "Image Filter Studio" },
            { value: "hex", label: "HEX Color to CSS Filter" },
          ]}
        />
        <Badge tone="neutral" size="sm" pill>
          {toolMode === "hex" ? "Recolor Black SVG / PNG to HEX" : "10 CSS Filter Functions"}
        </Badge>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.svg"
        hidden
        onChange={(e) => {
          if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
          e.target.value = "";
        }}
      />

      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded into CSS Filter Studio"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {errorMessage && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {toolMode === "hex" ? (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header flex-wrap-gap">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <Badge tone="neutral" size="sm" pill>
                    Target: {hexSolution?.hex ?? normalizedPickerHex}
                  </Badge>
                  {hexSolution && (
                    <Badge
                      tone={hexSolution.loss < 1 ? "success" : hexSolution.loss < 5 ? "info" : "warning"}
                      size="sm"
                      pill
                    >
                      Loss: {hexSolution.loss}{" "}
                      {hexSolution.loss < 1
                        ? "(Perfect Match)"
                        : hexSolution.loss < 5
                          ? "(Close Match)"
                          : "(Approximate)"}
                    </Badge>
                  )}
                </div>
                <div className="flex-align-gap-sm">
                  <Tooltip content="Run optimizer again to search for an even lower color loss">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setHexSolveTick((t) => t + 1)}
                    >
                      <RefreshCw size={14} className="notice-icon" /> Re-solve
                    </Button>
                  </Tooltip>
                </div>
              </div>

              <div className="hex-compare-grid">
                <div className="hex-swatch-card">
                  <div className="flex-row-between">
                    <span className="form-label">Target HEX Color</span>
                    <span className="text-sm text-secondary">
                      {hexSolution ? `rgb(${hexSolution.rgb.join(", ")})` : ""}
                    </span>
                  </div>
                  <canvas
                    ref={hexTargetCanvasRef}
                    aria-label="Target HEX color preview"
                    className="hex-swatch-canvas"
                  />
                </div>

                <div className="hex-swatch-card">
                  <div className="flex-row-between">
                    <span className="form-label">CSS Filtered (#000000 Base)</span>
                    <Badge tone="neutral" size="sm" pill>
                      Live Filter
                    </Badge>
                  </div>
                  <canvas
                    ref={hexFilteredCanvasRef}
                    aria-label="CSS filtered black graphic preview"
                    className="hex-swatch-canvas"
                  />
                </div>
              </div>

              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">How to apply</span>
                  <span className="metadata-value">
                    Apply to a pure black (#000000) SVG, icon, or PNG element
                  </span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Tip</span>
                  <span className="metadata-value">
                    If your SVG isn&apos;t pure black, add brightness(0) saturate(100%) before this filter
                  </span>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <div className="flex-row-between flex-wrap-gap">
                <div className="flex-align-gap-sm">
                  <Sparkles size={16} className="text-brand" />
                  <h3 className="sidebar-card-title">Generated CSS Filter for {hexSolution?.hex ?? normalizedPickerHex}</h3>
                </div>
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <SegmentedControl
                    value={hexCodeFormat}
                    onValueChange={(val) => setHexCodeFormat(val as CodeFormat)}
                    options={[
                      { value: "css", label: "CSS Rule" },
                      { value: "declaration", label: "Property" },
                      { value: "tailwind", label: "Tailwind" },
                    ]}
                  />
                  <Button type="button" variant="primary" size="sm" onClick={handleCopyHexCode}>
                    {hexCopied ? <Check size={14} className="notice-icon" /> : <Copy size={14} className="notice-icon" />}
                    {hexCopied ? "Copied!" : "Copy Code"}
                  </Button>
                </div>
              </div>

              <textarea
                readOnly
                rows={hexCodeFormat === "css" ? 3 : 2}
                value={hexGeneratedCode}
                aria-label="Generated HEX CSS filter code"
                className="code-block-textarea"
              />
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <div className="flex-row-between">
                <h3 className="sidebar-card-title flex-align-center">
                  <Pipette size={16} /> Target HEX Color
                </h3>
                <Button type="button" variant="ghost" size="sm" onClick={handleRandomHex}>
                  <Shuffle size={14} className="notice-icon" /> Random
                </Button>
              </div>

              <div className="flex-align-gap-sm">
                <input
                  type="color"
                  aria-label="Pick target HEX color"
                  value={normalizedPickerHex}
                  onChange={(e) => setHexInput(e.target.value)}
                  className="color-swatch-input"
                />
                <input
                  type="text"
                  aria-label="Target HEX color code"
                  value={hexInput}
                  onChange={(e) => setHexInput(e.target.value)}
                  placeholder="#3b82f6"
                  maxLength={7}
                  className="form-input"
                />
              </div>

              <div className="flex-col-gap">
                <span className="form-label">Popular Colors</span>
                <div className="preset-grid-4">
                  {POPULAR_HEX_SWATCHES.map((swatch) => (
                    <Button
                      key={swatch.hex}
                      type="button"
                      variant={normalizedPickerHex === swatch.hex ? "primary" : "secondary"}
                      size="sm"
                      className="preset-btn"
                      onClick={() => setHexInput(swatch.hex)}
                    >
                      {swatch.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {hexSolution && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Solved Filter Breakdown</h3>
                <div className="metadata-strip-box">
                  <div className="metadata-row">
                    <span className="metadata-label">invert</span>
                    <span className="metadata-value">{hexSolution.values.invert}%</span>
                  </div>
                  <div className="metadata-row">
                    <span className="metadata-label">sepia</span>
                    <span className="metadata-value">{hexSolution.values.sepia}%</span>
                  </div>
                  <div className="metadata-row">
                    <span className="metadata-label">saturate</span>
                    <span className="metadata-value">{hexSolution.values.saturate}%</span>
                  </div>
                  <div className="metadata-row">
                    <span className="metadata-label">hue-rotate</span>
                    <span className="metadata-value">{hexSolution.values.hueRotate}deg</span>
                  </div>
                  <div className="metadata-row">
                    <span className="metadata-label">brightness</span>
                    <span className="metadata-value">{hexSolution.values.brightness}%</span>
                  </div>
                  <div className="metadata-row">
                    <span className="metadata-label">contrast</span>
                    <span className="metadata-value">{hexSolution.values.contrast}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
      <div className="tool-layout-grid">
        {/* Left: Interactive Preview + Live CSS Output */}
        <div className="tool-main-panel">
          <div
            className={`preview-panel ${isDragging ? "is-dragover" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
            }}
          >
            <div className="preview-panel-header flex-wrap-gap">
              <div className="flex-align-gap-sm flex-wrap-gap">
                <Badge tone="neutral" size="sm" pill>
                  {dimensions.w} × {dimensions.h} px
                </Badge>
                <Badge tone={activeFilterCount > 0 ? "info" : "neutral"} size="sm" pill>
                  {activeFilterCount > 0 ? `${activeFilterCount} Active` : "No Filters"}
                </Badge>
              </div>

              <div className="flex-align-gap-sm flex-wrap-gap">
                <SegmentedControl
                  value={viewMode}
                  onValueChange={(val) => setViewMode(val as ViewMode)}
                  options={[
                    { value: "filtered", label: "Filtered" },
                    { value: "compare", label: "Compare" },
                    { value: "original", label: "Original" },
                  ]}
                />
                <Tooltip content="Upload your own PNG, JPG, WebP, or SVG image">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <UploadCloud size={14} className="notice-icon" /> Upload Photo
                  </Button>
                </Tooltip>
                {customFile && (
                  <Tooltip content="Switch back to built-in sample photo">
                    <Button type="button" variant="ghost" size="sm" onClick={handleUseSample}>
                      <ImageIcon size={14} className="notice-icon" /> Sample
                    </Button>
                  </Tooltip>
                )}
                <Tooltip content="Reset all sliders to neutral defaults">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleResetFilters}
                    disabled={activeFilterCount === 0}
                  >
                    <RotateCcw size={14} className="notice-icon" /> Reset
                  </Button>
                </Tooltip>
              </div>
            </div>

            <div className="checkerboard-bg tool-preview-stage">
              {viewMode === "compare" && originalUrl && filteredUrl ? (
                <ImageCompare
                  before={
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={originalUrl} alt="Original unfiltered image" />
                  }
                  after={
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={filteredUrl} alt="CSS filtered image preview" />
                  }
                  labels={["Original", "Filtered"]}
                  defaultPosition={50}
                  aspectRatio={`${dimensions.w} / ${dimensions.h}`}
                />
              ) : (
                <canvas
                  ref={previewCanvasRef}
                  aria-label="Live CSS Filter Preview Canvas"
                  className="tool-preview-img"
                />
              )}
            </div>

            <div className="metadata-strip-box">
              <div className="metadata-row">
                <span className="metadata-label">Preview Source</span>
                <span className="metadata-value truncate-text">
                  {customFile ? customFile.name : "Built-in Landscape Sample (or drop any image above)"}
                </span>
              </div>
              <div className="metadata-row">
                <span className="metadata-label">Active Preset</span>
                <Badge tone="neutral" size="sm" pill>
                  {FILTER_PRESETS.find((p) => p.id === activePreset)?.label ?? "Custom"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Generated CSS Code Panel */}
          <div className="sidebar-card">
            <div className="flex-row-between flex-wrap-gap">
              <div className="flex-align-gap-sm">
                <Sparkles size={16} className="text-brand" />
                <h3 className="sidebar-card-title">Generated CSS Filter Code</h3>
              </div>
              <div className="flex-align-gap-sm flex-wrap-gap">
                <SegmentedControl
                  value={codeFormat}
                  onValueChange={(val) => setCodeFormat(val as CodeFormat)}
                  options={[
                    { value: "css", label: "CSS Rule" },
                    { value: "declaration", label: "Property" },
                    { value: "tailwind", label: "Tailwind" },
                  ]}
                />
                <Button type="button" variant="primary" size="sm" onClick={handleCopyCode}>
                  {copied ? <Check size={14} className="notice-icon" /> : <Copy size={14} className="notice-icon" />}
                  {copied ? "Copied!" : "Copy Code"}
                </Button>
              </div>
            </div>

            <textarea
              readOnly
              rows={codeFormat === "css" ? 4 : 2}
              value={generatedCode}
              aria-label="Generated CSS filter code"
              className="code-block-textarea"
            />

            {codeFormat !== "tailwind" && (
              <Checkbox
                label="Include default filter values"
                description="Outputs all 9 standard CSS filter functions even when at their neutral value."
                checked={includeDefaults}
                onCheckedChange={(checked) => setIncludeDefaults(checked === true)}
              />
            )}
          </div>
        </div>

        {/* Right: Presets, Sliders & Export */}
        <div className="tool-sidebar-panel">
          <div className="sidebar-card">
            <div className="flex-row-between">
              <h3 className="sidebar-card-title flex-align-center">
                <SlidersHorizontal size={16} /> Filter Presets
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                disabled={activeFilterCount === 0}
              >
                Clear
              </Button>
            </div>

            <div className="preset-grid-3">
              {FILTER_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  type="button"
                  variant={activePreset === preset.id ? "primary" : "secondary"}
                  size="sm"
                  className="preset-btn"
                  onClick={() => applyPreset(preset)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="sidebar-card">
            <h3 className="sidebar-card-title">Light &amp; Color Adjustments</h3>
            <div className="flex-col-gap-md">
              <Slider
                label="Brightness"
                value={filters.brightness}
                min={0}
                max={200}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("brightness", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Contrast"
                value={filters.contrast}
                min={0}
                max={200}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("contrast", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Saturate"
                value={filters.saturate}
                min={0}
                max={200}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("saturate", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Hue Rotate"
                value={filters.hueRotate}
                min={0}
                max={360}
                step={1}
                showValue
                format={(v) => `${v}°`}
                onValueChange={(val) => updateFilter("hueRotate", typeof val === "number" ? val : val[0])}
              />
            </div>
          </div>

          <div className="sidebar-card">
            <h3 className="sidebar-card-title">Tone, Effects &amp; Blur</h3>
            <div className="flex-col-gap-md">
              <Slider
                label="Grayscale"
                value={filters.grayscale}
                min={0}
                max={100}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("grayscale", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Sepia"
                value={filters.sepia}
                min={0}
                max={100}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("sepia", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Invert"
                value={filters.invert}
                min={0}
                max={100}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("invert", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Blur"
                value={filters.blur}
                min={0}
                max={20}
                step={0.5}
                showValue
                format={(v) => `${v}px`}
                onValueChange={(val) => updateFilter("blur", typeof val === "number" ? val : val[0])}
              />
              <Slider
                label="Opacity"
                value={filters.opacity}
                min={0}
                max={100}
                step={1}
                showValue
                format={(v) => `${v}%`}
                onValueChange={(val) => updateFilter("opacity", typeof val === "number" ? val : val[0])}
              />
            </div>

            <Accordion
              size="md"
              defaultOpen={-1}
              items={[
                {
                  title: "Drop Shadow Filter",
                  content: (
                    <div className="flex-col-gap-md">
                      <Checkbox
                        label="Enable drop-shadow()"
                        checked={filters.dropShadowEnabled}
                        onCheckedChange={(checked) =>
                          updateFilter("dropShadowEnabled", checked === true)
                        }
                      />
                      {filters.dropShadowEnabled && (
                        <>
                          <Slider
                            label="Offset X"
                            value={filters.shadowX}
                            min={-40}
                            max={40}
                            step={1}
                            showValue
                            format={(v) => `${v}px`}
                            onValueChange={(val) =>
                              updateFilter("shadowX", typeof val === "number" ? val : val[0])
                            }
                          />
                          <Slider
                            label="Offset Y"
                            value={filters.shadowY}
                            min={-40}
                            max={40}
                            step={1}
                            showValue
                            format={(v) => `${v}px`}
                            onValueChange={(val) =>
                              updateFilter("shadowY", typeof val === "number" ? val : val[0])
                            }
                          />
                          <Slider
                            label="Shadow Blur"
                            value={filters.shadowBlur}
                            min={0}
                            max={50}
                            step={1}
                            showValue
                            format={(v) => `${v}px`}
                            onValueChange={(val) =>
                              updateFilter("shadowBlur", typeof val === "number" ? val : val[0])
                            }
                          />
                          <div className="flex-row-between">
                            <label className="form-label" htmlFor="css-filter-shadow-color">
                              Shadow Color
                            </label>
                            <div className="flex-align-gap-sm">
                              <input
                                id="css-filter-shadow-color"
                                type="color"
                                value={filters.shadowColor}
                                onChange={(e) => updateFilter("shadowColor", e.target.value)}
                                className="color-swatch-input"
                              />
                              <span className="text-sm text-secondary">{filters.shadowColor}</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <div className="sidebar-card">
            <h3 className="sidebar-card-title">Export Filtered Image</h3>
            <div className="flex-col-gap">
              <label className="form-label">Output Format</label>
              <SegmentedControl
                value={exportFormat}
                onValueChange={(val) => setExportFormat(val as ExportFormat)}
                fullWidth
                options={[
                  { value: "png", label: "PNG" },
                  { value: "jpeg", label: "JPG" },
                  { value: "webp", label: "WebP" },
                ]}
              />
            </div>

            <div className="sidebar-actions-group">
              <Button type="button" variant="primary" size="lg" onClick={handleDownloadImage}>
                <Download size={16} /> Download Filtered Image
              </Button>
              <Button type="button" variant="secondary" size="md" onClick={handleCopyCode}>
                {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                {copied ? "CSS Copied!" : "Copy CSS Filter"}
              </Button>
            </div>
          </div>

          {handoffFiles.length > 0 && (
            <NextActionsPanel
              files={handoffFiles}
              sourceTool="cssfilter"
              sourceToolLabel="CSS Filter Generator"
              primaryActionKey="compress"
              secondaryActionKeys={["webp", "png", "base64"]}
            />
          )}
        </div>
      </div>
      )}

      <div className="pdf-toast-stack">
        <Toast
          title={toastState.title}
          description={toastState.description}
          open={toastState.open}
          onOpenChange={(open) => setToastState((prev) => ({ ...prev, open }))}
          duration={3200}
        />
      </div>
    </div>
  );
}
