"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { UserCheck, Download, Trash2, Printer } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";

interface PassportPreset {
  id: string;
  label: string;
  dimsLabel: string;
  width: number;
  height: number;
}

const PRESETS: PassportPreset[] = [
  { id: "us-2x2", label: "US Passport / Visa", dimsLabel: "2×2 in (600×600px)", width: 600, height: 600 },
  { id: "uk-eu-35x45", label: "UK / EU / India / Schengen", dimsLabel: "35×45 mm (413×531px)", width: 413, height: 531 },
  { id: "ca-50x70", label: "Canada Passport", dimsLabel: "50×70 mm (591×827px)", width: 591, height: 827 },
  { id: "cn-33x48", label: "China Visa / Passport", dimsLabel: "33×48 mm (390×567px)", width: 390, height: 567 },
  { id: "jp-35x45", label: "Japan / Australia", dimsLabel: "35×45 mm (413×531px)", width: 413, height: 531 },
];

export default function PassportPhotoClient() {
  const [file, setFile] = useState<File | null>(null);
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [presetId, setPresetId] = useState<string>("us-2x2");
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const handleFileSelect = useCallback((selected: File) => {
    if (!selected.type.startsWith("image/")) return;
    setFile(selected);
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setBaseImg(img);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  const drawSinglePhoto = useCallback(
    (target: HTMLCanvasElement, includeGuide: boolean) => {
      if (!baseImg) return;
      const { width, height } = preset;
      target.width = width;
      target.height = height;
      const ctx = target.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      const coverScale = Math.max(width / baseImg.width, height / baseImg.height) * zoom;
      const drawW = baseImg.width * coverScale;
      const drawH = baseImg.height * coverScale;
      const dx = (width - drawW) / 2 + (offsetX / 100) * width;
      const dy = (height - drawH) / 2 + (offsetY / 100) * height;

      ctx.drawImage(baseImg, dx, dy, drawW, drawH);

      if (includeGuide) {
        ctx.save();
        ctx.strokeStyle = "rgba(16, 185, 129, 0.75)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(width / 2, height * 0.45, width * 0.24, height * 0.29, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(width * 0.15, height * 0.42);
        ctx.lineTo(width * 0.85, height * 0.42);
        ctx.stroke();
        ctx.restore();
      }
    },
    [baseImg, preset, zoom, offsetX, offsetY, bgColor]
  );

  useEffect(() => {
    if (canvasRef.current && baseImg) {
      drawSinglePhoto(canvasRef.current, showGuide);
    }
  }, [baseImg, drawSinglePhoto, showGuide]);

  const handleDownloadSingle = () => {
    if (!baseImg) return;
    const out = document.createElement("canvas");
    drawSinglePhoto(out, false);
    out.toBlob(
      (blob) => {
        if (blob) saveAs(blob, `snapimg-passport-${preset.id}.jpg`);
      },
      "image/jpeg",
      0.95
    );
  };

  const handleDownloadSheet = () => {
    if (!baseImg) return;
    const single = document.createElement("canvas");
    drawSinglePhoto(single, false);

    const sheet = document.createElement("canvas");
    sheet.width = 1800;
    sheet.height = 1200;
    const ctx = sheet.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheet.width, sheet.height);

    const cols = 3;
    const rows = 2;
    const gap = 28;
    const cellW = Math.min(preset.width, Math.floor((sheet.width - gap * (cols + 1)) / cols));
    const cellH = Math.round((preset.height / preset.width) * cellW);
    const startX = Math.floor((sheet.width - (cols * cellW + (cols - 1) * gap)) / 2);
    const startY = Math.floor((sheet.height - (rows * cellH + (rows - 1) * gap)) / 2);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * (cellW + gap);
        const y = startY + r * (cellH + gap);
        ctx.drawImage(single, x, y, cellW, cellH);
        ctx.strokeStyle = "#e2e4e9";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellW, cellH);
      }
    }

    sheet.toBlob(
      (blob) => {
        if (blob) saveAs(blob, `snapimg-passport-4x6-sheet-${preset.id}.jpg`);
      },
      "image/jpeg",
      0.95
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
            <UserCheck width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select a portrait photo for passport sizing</h3>
          <p className="dropzone-hint">US 2×2&quot;, UK/EU/India 35×45mm, Canada, China &amp; printable 4×6&quot; sheet</p>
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
                    {preset.dimsLabel}
                  </Badge>
                  <Badge tone="success" size="sm" pill>
                    300 DPI
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={() => { setBaseImg(null); setFile(null); }}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="tool-preview-stage" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
                <canvas
                  ref={canvasRef}
                  style={{ maxWidth: "100%", maxHeight: "420px", borderRadius: "10px", border: "1px solid var(--border)" }}
                />
                <div className="flex-align-gap-sm flex-wrap-gap" style={{ justifyContent: "center" }}>
                  <Button type="button" variant="primary" size="md" onClick={handleDownloadSingle}>
                    <Download size={16} className="notice-icon" /> Download Single ({preset.dimsLabel})
                  </Button>
                  <Button type="button" variant="secondary" size="md" onClick={handleDownloadSheet}>
                    <Printer size={16} className="notice-icon" /> Download 4×6&quot; Print Sheet (6 Photos)
                  </Button>
                </div>
                {file && <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: 0 }}>{file.name}</p>}
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Passport Settings</h3>

              <div className="flex-col-gap">
                <div>
                  <label className="form-label" htmlFor="passport-preset">Country / Size Preset</label>
                  <DropdownMenu
                    id="passport-preset"
                    fullWidth
                    label={`${preset.label} — ${preset.dimsLabel}`}
                    items={PRESETS.map((p) => ({
                      label: `${p.label} — ${p.dimsLabel}`,
                      selected: p.id === presetId,
                      onSelect: () => setPresetId(p.id),
                    }))}
                  />
                </div>

                <div>
                  <label className="form-label">Zoom: {Math.round(zoom * 100)}%</label>
                  <input type="range" min={0.6} max={2.5} step={0.02} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} style={{ width: "100%" }} />
                </div>

                <div>
                  <label className="form-label">Horizontal Position: {offsetX}%</label>
                  <input type="range" min={-50} max={50} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} style={{ width: "100%" }} />
                </div>

                <div>
                  <label className="form-label">Vertical Position: {offsetY}%</label>
                  <input type="range" min={-50} max={50} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} style={{ width: "100%" }} />
                </div>

                <div>
                  <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "14px", fontWeight: 600 }}>
                    <span>Background Fill</span>
                    <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                  </label>
                </div>

                <div>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", cursor: "pointer" }}>
                    <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} />
                    Show Biometric Face Alignment Guide
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
