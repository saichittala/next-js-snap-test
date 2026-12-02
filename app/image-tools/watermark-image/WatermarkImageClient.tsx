"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { Stamp, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";

type WatermarkMode = "text" | "logo";
type WatermarkPosition = "center" | "bottom-right" | "bottom-left" | "top-right" | "top-left" | "tile";

const WATERMARK_POSITIONS: { value: WatermarkPosition; label: string }[] = [
  { value: "bottom-right", label: "Bottom Right" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "top-right", label: "Top Right" },
  { value: "top-left", label: "Top Left" },
  { value: "center", label: "Center" },
  { value: "tile", label: "Tiled Grid (Repeat)" },
];

export default function WatermarkImageClient() {
  const [file, setFile] = useState<File | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<WatermarkMode>("text");
  const [text, setText] = useState("© SnapIMG");
  const [fontSize, setFontSize] = useState(42);
  const [textColor, setTextColor] = useState("#ffffff");
  const [opacity, setOpacity] = useState(0.55);
  const [angle, setAngle] = useState(-25);
  const [position, setPosition] = useState<WatermarkPosition>("bottom-right");
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [logoScale, setLogoScale] = useState(20);
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((selected: File) => {
    if (!selected.type.startsWith("image/")) return;
    setFile(selected);
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setBaseImg(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  const handleLogoSelect = (selected: File) => {
    if (!selected.type.startsWith("image/")) return;
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setLogoImg(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const renderCanvas = useCallback(
    (targetCanvas: HTMLCanvasElement) => {
      if (!baseImg) return;
      const w = baseImg.width;
      const h = baseImg.height;
      targetCanvas.width = w;
      targetCanvas.height = h;
      const ctx = targetCanvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(baseImg, 0, 0, w, h);

      ctx.save();
      ctx.globalAlpha = opacity;
      const rad = (angle * Math.PI) / 180;
      const pad = Math.max(24, Math.round(Math.min(w, h) * 0.04));

      if (mode === "text" && text.trim()) {
        const scaledFont = Math.max(14, Math.round((fontSize / 1000) * Math.max(w, h)));
        ctx.font = `700 ${scaledFont}px Manrope, sans-serif`;
        ctx.fillStyle = textColor;
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 4;

        if (position === "tile") {
          const stepX = Math.max(180, ctx.measureText(text).width + 80);
          const stepY = Math.max(120, scaledFont * 3);
          for (let y = -h; y < h * 2; y += stepY) {
            for (let x = -w; x < w * 2; x += stepX) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(rad);
              ctx.fillText(text, 0, 0);
              ctx.restore();
            }
          }
        } else {
          const metrics = ctx.measureText(text);
          const halfW = metrics.width / 2;
          const halfH = scaledFont / 2;
          let cx = w / 2;
          let cy = h / 2;
          if (position === "bottom-right") { cx = w - pad - halfW; cy = h - pad - halfH; }
          if (position === "bottom-left") { cx = pad + halfW; cy = h - pad - halfH; }
          if (position === "top-right") { cx = w - pad - halfW; cy = pad + halfH; }
          if (position === "top-left") { cx = pad + halfW; cy = pad + halfH; }
          ctx.translate(cx, cy);
          ctx.rotate(rad);
          ctx.fillText(text, 0, 0);
        }
      } else if (mode === "logo" && logoImg) {
        const lw = Math.round((w * logoScale) / 100);
        const lh = Math.round((logoImg.height / logoImg.width) * lw);
        if (position === "tile") {
          const stepX = lw + 60;
          const stepY = lh + 60;
          for (let y = 0; y < h; y += stepY) {
            for (let x = 0; x < w; x += stepX) {
              ctx.save();
              ctx.translate(x + lw / 2, y + lh / 2);
              ctx.rotate(rad);
              ctx.drawImage(logoImg, -lw / 2, -lh / 2, lw, lh);
              ctx.restore();
            }
          }
        } else {
          let x = (w - lw) / 2;
          let y = (h - lh) / 2;
          if (position === "bottom-right") { x = w - lw - pad; y = h - lh - pad; }
          if (position === "bottom-left") { x = pad; y = h - lh - pad; }
          if (position === "top-right") { x = w - lw - pad; y = pad; }
          if (position === "top-left") { x = pad; y = pad; }
          ctx.translate(x + lw / 2, y + lh / 2);
          ctx.rotate(rad);
          ctx.drawImage(logoImg, -lw / 2, -lh / 2, lw, lh);
        }
      }
      ctx.restore();
    },
    [baseImg, mode, text, fontSize, textColor, opacity, angle, position, logoImg, logoScale]
  );

  useEffect(() => {
    if (canvasRef.current && baseImg) {
      renderCanvas(canvasRef.current);
    }
  }, [baseImg, renderCanvas]);

  const handleDownload = () => {
    if (!canvasRef.current || !file) return;
    const mime = format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
    canvasRef.current.toBlob(
      (blob) => {
        if (blob) {
          const baseName = file.name.replace(/\.[^.]+$/, "");
          saveAs(blob, `${baseName}-watermarked.${format === "jpeg" ? "jpg" : format}`);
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
            <Stamp width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an image to add a watermark</h3>
          <p className="dropzone-hint">Supports JPG, PNG, and WebP — 100% private in your browser</p>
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
                    Client-Side
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={() => { setBaseImg(null); setFile(null); }}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="tool-preview-stage" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
                <canvas ref={canvasRef} className="tool-preview-img" style={{ maxWidth: "100%", maxHeight: "480px", objectFit: "contain" }} />
                <Button type="button" variant="primary" size="md" onClick={handleDownload}>
                  <Download size={16} className="notice-icon" /> Download Watermarked Image
                </Button>
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Watermark Options</h3>

              <div className="flex-col-gap">
                <div>
                  <label className="form-label">Watermark Type</label>
                  <SegmentedControl
                    value={mode}
                    onValueChange={(val) => setMode(val as WatermarkMode)}
                    options={[
                      { value: "text", label: "Text" },
                      { value: "logo", label: "Logo Image" },
                    ]}
                    fullWidth
                  />
                </div>

                {mode === "text" ? (
                  <>
                    <div>
                      <label className="form-label" htmlFor="wm-text">Watermark Text</label>
                      <input
                        id="wm-text"
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div>
                      <label className="form-label">Font Size ({fontSize}) &amp; Color</label>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <input type="range" min={16} max={120} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} style={{ flex: 1 }} />
                        <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} aria-label="Watermark Color" />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="form-label">Upload Logo (PNG / SVG)</label>
                    <input ref={logoInputRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleLogoSelect(e.target.files[0])} />
                    <Button type="button" variant="secondary" size="sm" onClick={() => logoInputRef.current?.click()}>
                      {logoImg ? "Replace Logo Image" : "Select Logo Image"}
                    </Button>
                    {logoImg && (
                      <div style={{ marginTop: "10px" }}>
                        <label className="form-label">Logo Width: {logoScale}%</label>
                        <input type="range" min={5} max={60} value={logoScale} onChange={(e) => setLogoScale(Number(e.target.value))} style={{ width: "100%" }} />
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="form-label" htmlFor="wm-position">Position</label>
                  <DropdownMenu
                    id="wm-position"
                    fullWidth
                    label={WATERMARK_POSITIONS.find((p) => p.value === position)?.label ?? "Bottom Right"}
                    items={WATERMARK_POSITIONS.map((p) => ({
                      label: p.label,
                      selected: position === p.value,
                      onSelect: () => setPosition(p.value),
                    }))}
                  />
                </div>

                <div>
                  <label className="form-label">Opacity: {Math.round(opacity * 100)}%</label>
                  <input type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} style={{ width: "100%" }} />
                </div>

                <div>
                  <label className="form-label">Rotation: {angle}°</label>
                  <input type="range" min={-90} max={90} value={angle} onChange={(e) => setAngle(Number(e.target.value))} style={{ width: "100%" }} />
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
