"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { EyeOff, Download, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";

type BlurMode = "brush-pixelate" | "brush-blur" | "full-blur";

interface BrushStroke {
  points: { x: number; y: number }[];
  radius: number;
  mode: "brush-pixelate" | "brush-blur";
  strength: number;
}

export default function BlurImageClient() {
  const [file, setFile] = useState<File | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<BlurMode>("brush-pixelate");
  const [brushRadius, setBrushRadius] = useState<number>(36);
  const [strength, setStrength] = useState<number>(16);
  const [strokes, setStrokes] = useState<BrushStroke[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentStrokeRef = useRef<BrushStroke | null>(null);

  const handleFileSelect = useCallback((selected: File) => {
    if (!selected.type.startsWith("image/")) return;
    setFile(selected);
    setStrokes([]);
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setBaseImg(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  const renderAll = useCallback(
    (activeStroke?: BrushStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas || !baseImg) return;
      const w = baseImg.width;
      const h = baseImg.height;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);

      if (mode === "full-blur") {
        ctx.save();
        ctx.filter = `blur(${strength}px)`;
        ctx.drawImage(baseImg, 0, 0, w, h);
        ctx.restore();
        return;
      }

      ctx.drawImage(baseImg, 0, 0, w, h);

      const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
      if (allStrokes.length === 0) return;

      const hasPix = allStrokes.some((s) => s.mode === "brush-pixelate");
      const hasBlur = allStrokes.some((s) => s.mode === "brush-blur");

      let pixCanvas: HTMLCanvasElement | null = null;
      if (hasPix) {
        pixCanvas = document.createElement("canvas");
        pixCanvas.width = w;
        pixCanvas.height = h;
        const pctx = pixCanvas.getContext("2d");
        if (pctx) {
          const block = Math.max(6, strength);
          const sw = Math.max(1, Math.floor(w / block));
          const sh = Math.max(1, Math.floor(h / block));
          const tiny = document.createElement("canvas");
          tiny.width = sw;
          tiny.height = sh;
          tiny.getContext("2d")?.drawImage(baseImg, 0, 0, sw, sh);
          pctx.imageSmoothingEnabled = false;
          pctx.drawImage(tiny, 0, 0, sw, sh, 0, 0, w, h);
        }
      }

      let blurCanvas: HTMLCanvasElement | null = null;
      if (hasBlur) {
        blurCanvas = document.createElement("canvas");
        blurCanvas.width = w;
        blurCanvas.height = h;
        const bctx = blurCanvas.getContext("2d");
        if (bctx) {
          bctx.filter = `blur(${Math.max(4, strength)}px)`;
          bctx.drawImage(baseImg, 0, 0, w, h);
        }
      }

      for (const stroke of allStrokes) {
        const src = stroke.mode === "brush-pixelate" ? pixCanvas : blurCanvas;
        if (!src || stroke.points.length === 0) continue;
        ctx.save();
        ctx.beginPath();
        for (const pt of stroke.points) {
          ctx.moveTo(pt.x + stroke.radius, pt.y);
          ctx.arc(pt.x, pt.y, stroke.radius, 0, Math.PI * 2);
        }
        ctx.clip();
        ctx.drawImage(src, 0, 0);
        ctx.restore();
      }
    },
    [baseImg, mode, strength, strokes]
  );

  useEffect(() => {
    renderAll();
  }, [renderAll]);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode === "full-blur" || !canvasRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const scaleFactor = canvasRef.current.width / Math.max(1, canvasRef.current.getBoundingClientRect().width);
    const pt = getCanvasCoords(e);
    const stroke: BrushStroke = {
      points: [pt],
      radius: brushRadius * scaleFactor,
      mode,
      strength,
    };
    currentStrokeRef.current = stroke;
    setIsDrawing(true);
    renderAll(stroke);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentStrokeRef.current) return;
    const pt = getCanvasCoords(e);
    currentStrokeRef.current.points.push(pt);
    renderAll(currentStrokeRef.current);
  };

  const onPointerUp = () => {
    if (!isDrawing || !currentStrokeRef.current) return;
    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    setIsDrawing(false);
    setStrokes((prev) => [...prev, finished]);
  };

  const handleDownload = () => {
    if (!canvasRef.current || !file) return;
    const mime = format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
    canvasRef.current.toBlob(
      (blob) => {
        if (blob) {
          const baseName = file.name.replace(/\.[^.]+$/, "");
          saveAs(blob, `${baseName}-blurred.${format === "jpeg" ? "jpg" : format}`);
        }
      },
      mime,
      0.92
    );
  };

  return (
    <div className="tool-workspace">
      {!baseImg ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <div className="dropzone-icon-box">
            <EyeOff width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an image to blur or pixelate</h3>
          <p className="dropzone-hint">Paint to redact faces or sensitive info, or apply full-image blur locally</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <Badge tone="neutral" size="sm" pill>
                    {baseImg.width} × {baseImg.height}px
                  </Badge>
                  <Badge tone="success" size="sm" pill>
                    Privacy Tool
                  </Badge>
                </div>
                <div className="flex-align-gap-sm">
                  {strokes.length > 0 && mode !== "full-blur" && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setStrokes((prev) => prev.slice(0, -1))}>
                      <RotateCcw size={14} className="notice-icon" /> Undo
                    </Button>
                  )}
                  <Button type="button" variant="ghost" size="sm" onClick={() => { setBaseImg(null); setFile(null); setStrokes([]); }}>
                    <Trash2 size={14} className="notice-icon" /> Reset
                  </Button>
                </div>
              </div>

              <div className="tool-preview-stage" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
                <canvas
                  ref={canvasRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  className="tool-preview-img"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "480px",
                    cursor: mode === "full-blur" ? "default" : "crosshair",
                    touchAction: "none",
                  }}
                />
                {mode !== "full-blur" && (
                  <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: 0 }}>
                    Click and drag across the image to {mode === "brush-pixelate" ? "pixelate" : "blur"} faces or sensitive details.
                  </p>
                )}
                <Button type="button" variant="primary" size="md" onClick={handleDownload}>
                  <Download size={16} className="notice-icon" /> Download Image
                </Button>
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Blur &amp; Pixelate</h3>

              <div className="flex-col-gap">
                <div>
                  <label className="form-label">Mode</label>
                  <SegmentedControl
                    value={mode}
                    onValueChange={(val) => setMode(val as BlurMode)}
                    options={[
                      { value: "brush-pixelate", label: "Pixelate" },
                      { value: "brush-blur", label: "Blur Brush" },
                      { value: "full-blur", label: "Full Blur" },
                    ]}
                    fullWidth
                  />
                </div>

                {mode !== "full-blur" && (
                  <div>
                    <label className="form-label">Brush Size: {brushRadius}px</label>
                    <input type="range" min={10} max={90} value={brushRadius} onChange={(e) => setBrushRadius(Number(e.target.value))} style={{ width: "100%" }} />
                  </div>
                )}

                <div>
                  <label className="form-label">
                    {mode === "brush-pixelate" ? `Pixel Block Size: ${strength}px` : `Blur Intensity: ${strength}px`}
                  </label>
                  <input type="range" min={4} max={45} value={strength} onChange={(e) => setStrength(Number(e.target.value))} style={{ width: "100%" }} />
                </div>

                <div>
                  <label className="form-label">Output Format</label>
                  <SegmentedControl
                    value={format}
                    onValueChange={(val) => setFormat(val as "png" | "jpeg" | "webp")}
                    options={[
                      { value: "png", label: "PNG" },
                      { value: "jpeg", label: "JPG" },
                      { value: "webp", label: "WebP" },
                    ]}
                    fullWidth
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
