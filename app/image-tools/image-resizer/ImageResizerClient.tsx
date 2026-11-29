"use client";

import React, { useState, useRef, useEffect } from "react";
import { saveAs } from "file-saver";
import { Crop, Download, Trash2, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

export default function ImageResizerClient() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [origW, setOrigW] = useState<number>(0);
  const [origH, setOrigH] = useState<number>(0);
  const [targetW, setTargetW] = useState<number>(0);
  const [targetH, setTargetH] = useState<number>(0);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [resizedUrl, setResizedUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resizedUrl) URL.revokeObjectURL(resizedUrl);
    };
  }, [previewUrl, resizedUrl]);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resizedUrl) URL.revokeObjectURL(resizedUrl);

    setFile(selectedFile);
    setResizedUrl(null);
    const objUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objUrl);

    const img = new Image();
    img.onload = () => {
      setOrigW(img.width);
      setOrigH(img.height);
      setTargetW(img.width);
      setTargetH(img.height);
    };
    img.src = objUrl;
  };

  const handleWidthChange = (val: number) => {
    setTargetW(val);
    if (lockRatio && origW > 0) {
      setTargetH(Math.round((val / origW) * origH));
    }
  };

  const handleHeightChange = (val: number) => {
    setTargetH(val);
    if (lockRatio && origH > 0) {
      setTargetW(Math.round((val / origH) * origW));
    }
  };

  const setScalePreset = (percent: number) => {
    if (origW > 0 && origH > 0) {
      const w = Math.round((origW * percent) / 100);
      const h = Math.round((origH * percent) / 100);
      setTargetW(w);
      setTargetH(h);
    }
  };

  const processResize = async () => {
    if (!file || !previewUrl || targetW <= 0 || targetH <= 0) return;
    setIsProcessing(true);
    try {
      const img = new Image();
      img.src = previewUrl;
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize canvas");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const mimeType = format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          if (resizedUrl) URL.revokeObjectURL(resizedUrl);
          const outUrl = URL.createObjectURL(blob);
          setResizedUrl(outUrl);
          setIsProcessing(false);
        },
        mimeType,
        0.92
      );
    } catch (e) {
      console.error("Resize failed:", e);
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resizedUrl || !file) return;
    const ext = format === "jpeg" ? "jpg" : format;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    saveAs(resizedUrl, `${baseName}-${targetW}x${targetH}.${ext}`);
  };

  return (
    <div className="tool-workspace">
      {!previewUrl ? (
        <div
          className="dropzone-container"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              handleFileSelect(e.dataTransfer.files[0]);
            }
          }}
          role="button"
          tabIndex={0}
        >
          <div className="dropzone-icon-box">
            <Crop width={36} height={36} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an image to resize</h3>
          <p className="dropzone-hint">
            Supports JPG, PNG, WebP, SVG, and GIF (up to 100MB) • 100% Client-Side Private
          </p>
          <Button variant="primary" size="md" style={{ marginTop: 14 }}>
            Browse Files
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            accept="image/*"
            hidden
          />
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Main Preview */}
          <div className="tool-main-panel">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Badge tone="neutral" size="sm" pill>
                  Original: {origW} × {origH}px
                </Badge>
                <span style={{ color: "var(--text-muted)" }}>→</span>
                <Badge tone="info" size="sm" pill>
                  Target: {targetW} × {targetH}px
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFile(null);
                  setPreviewUrl(null);
                  setResizedUrl(null);
                }}
              >
                <Trash2 size={14} style={{ marginRight: 6 }} /> Reset
              </Button>
            </div>

            <div
              style={{
                position: "relative",
                minHeight: 420,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "var(--surface-muted, #f8fafc)",
                borderRadius: "var(--radius-20, 20px)",
                border: "1px solid var(--border)",
                overflow: "hidden",
                padding: 24,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resizedUrl || previewUrl}
                alt="Preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: 460,
                  objectFit: "contain",
                  borderRadius: 10,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                }}
              />
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Dimensions</h3>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>
                    Width (pixels)
                  </label>
                  <input
                    type="number"
                    value={targetW}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    min={1}
                    max={16000}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      fontSize: "0.95rem",
                      fontWeight: 600,
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 6 }}>
                    Height (pixels)
                  </label>
                  <input
                    type="number"
                    value={targetH}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                    min={1}
                    max={16000}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      fontSize: "0.95rem",
                      fontWeight: 600,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setLockRatio(!lockRatio)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    color: lockRatio ? "var(--brand)" : "var(--text-muted)",
                    padding: "4px 0",
                  }}
                >
                  {lockRatio ? <Lock size={16} /> : <Unlock size={16} />}
                  {lockRatio ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                </button>
              </div>

              {/* Percentage Presets */}
              <div style={{ marginTop: 18 }}>
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 8 }}>
                  Quick Percentage Scaling
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                  {[25, 50, 75, 200].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setScalePreset(pct)}
                      style={{
                        padding: "6px 0",
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        border: "1px solid var(--border)",
                        borderRadius: 6,
                        background: "var(--surface)",
                        cursor: "pointer",
                      }}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Export Format */}
              <div style={{ marginTop: 18 }}>
                <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 8 }}>
                  Output Format
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                  {(["png", "jpeg", "webp"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      style={{
                        padding: "8px 0",
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        border: format === fmt ? "2px solid var(--brand)" : "1px solid var(--border)",
                        borderRadius: 8,
                        background: format === fmt ? "var(--brand-subtle)" : "var(--surface)",
                        color: format === fmt ? "var(--brand)" : "var(--text-secondary)",
                        cursor: "pointer",
                      }}
                    >
                      {fmt === "jpeg" ? "JPG" : fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={processResize}
                  loading={isProcessing}
                  disabled={isProcessing}
                >
                  <Crop size={16} style={{ marginRight: 6 }} /> Apply New Size
                </Button>

                {resizedUrl && (
                  <Button variant="secondary" size="lg" onClick={handleDownload}>
                    <Download size={16} style={{ marginRight: 6 }} /> Download Resized Image
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
