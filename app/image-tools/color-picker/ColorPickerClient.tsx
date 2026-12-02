"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Pipette, Copy, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

interface PickedColor {
  hex: string;
  rgb: string;
  hsl: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): string {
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
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export default function ColorPickerClient() {
  const [baseImg, setBaseImg] = useState<HTMLImageElement | null>(null);
  const [picked, setPicked] = useState<PickedColor>({
    hex: "#121212",
    rgb: "rgb(18, 18, 18)",
    hsl: "hsl(0, 0%, 7%)",
  });
  const [palette, setPalette] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractPalette = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const stepX = Math.max(1, Math.floor(w / 40));
    const stepY = Math.max(1, Math.floor(h / 40));
    const data = ctx.getImageData(0, 0, w, h).data;
    const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();

    for (let y = 0; y < h; y += stepY) {
      for (let x = 0; x < w; x += stepX) {
        const idx = (y * w + x) * 4;
        if (data[idx + 3] < 128) continue;
        const r = Math.min(255, Math.round(data[idx] / 32) * 32);
        const g = Math.min(255, Math.round(data[idx + 1] / 32) * 32);
        const b = Math.min(255, Math.round(data[idx + 2] / 32) * 32);
        const key = `${r},${g},${b}`;
        const existing = buckets.get(key);
        if (existing) existing.count++;
        else buckets.set(key, { r, g, b, count: 1 });
      }
    }

    const sortedItems = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
    const sorted = sortedItems.slice(0, 6).map((c) => rgbToHex(c.r, c.g, c.b));
    setPalette(sorted);
    if (sortedItems[0]) {
      const top = sortedItems[0];
      setPicked({
        hex: rgbToHex(top.r, top.g, top.b),
        rgb: `rgb(${top.r}, ${top.g}, ${top.b})`,
        hsl: rgbToHsl(top.r, top.g, top.b),
      });
    }
  }, []);

  const handleFileSelect = useCallback((selected: File) => {
    if (!selected.type.startsWith("image/")) return;
    const url = URL.createObjectURL(selected);
    const img = new Image();
    img.onload = () => {
      setBaseImg(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, []);

  useEffect(() => {
    if (!baseImg || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = baseImg.width;
    canvas.height = baseImg.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(baseImg, 0, 0);
    extractPalette(ctx, baseImg.width, baseImg.height);
  }, [baseImg, extractPalette]);

  const pickAt = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    setPicked({
      hex: rgbToHex(r, g, b),
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: rgbToHsl(r, g, b),
    });
  };

  const copyValue = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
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
            <Pipette width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select any image to pick HEX, RGB &amp; HSL colors</h3>
          <p className="dropzone-hint">Click any pixel or extract the dominant color palette instantly</p>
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
                    Instant Eyedropper
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={() => setBaseImg(null)}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="tool-preview-stage" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
                <canvas
                  ref={canvasRef}
                  onClick={pickAt}
                  className="tool-preview-img"
                  style={{ maxWidth: "100%", maxHeight: "480px", cursor: "crosshair" }}
                />
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", margin: 0 }}>
                  Click anywhere on the image to sample the exact pixel color.
                </p>
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Color Inspector</h3>

              <div
                style={{
                  height: "64px",
                  borderRadius: "12px",
                  background: picked.hex,
                  border: "1px solid var(--border)",
                  marginBottom: "14px",
                }}
                aria-label={`Selected color ${picked.hex}`}
              />

              {[
                { label: "HEX", value: picked.hex },
                { label: "RGB", value: picked.rgb },
                { label: "HSL", value: picked.hsl },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    border: "1px solid var(--border)",
                    background: "var(--surface-muted)",
                    marginBottom: "8px",
                    gap: "8px",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-secondary)" }}>{item.label}</div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>{item.value}</div>
                  </div>
                  <Button type="button" variant="secondary" size="sm" onClick={() => copyValue(item.label, item.value)}>
                    {copiedKey === item.label ? <Check size={14} /> : <Copy size={14} />}
                  </Button>
                </div>
              ))}

              {palette.length > 0 && (
                <div style={{ marginTop: "16px" }}>
                  <label className="form-label">Dominant Palette (Click to Copy)</label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                    {palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => copyValue(hex, hex)}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "4px",
                          padding: "6px",
                          borderRadius: "10px",
                          border: "1px solid var(--border)",
                          background: "var(--surface)",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      >
                        <span style={{ width: "100%", height: "28px", borderRadius: "6px", background: hex, border: "1px solid var(--border-subtle)" }} />
                        <span>{copiedKey === hex ? "Copied!" : hex}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
