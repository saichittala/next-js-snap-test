"use client";

import React, { useState, useRef, useEffect } from "react";
import { saveAs } from "file-saver";
import { Layers, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

export default function SvgToPngClient() {
  const [file, setFile] = useState<File | null>(null);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(2);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (pngUrl) URL.revokeObjectURL(pngUrl);
    };
  }, [pngUrl]);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith(".svg") && selectedFile.type !== "image/svg+xml") return;
    if (pngUrl) URL.revokeObjectURL(pngUrl);

    setFile(selectedFile);
    setPngUrl(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setSvgContent(text);

      // Parse width/height from SVG
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "image/svg+xml");
      const svgEl = doc.querySelector("svg");
      let w = 800;
      let h = 800;
      if (svgEl) {
        if (svgEl.hasAttribute("viewBox")) {
          const parts = svgEl.getAttribute("viewBox")!.split(/[\s,]+/);
          if (parts.length >= 4) {
            w = parseFloat(parts[2]) || 800;
            h = parseFloat(parts[3]) || 800;
          }
        } else {
          w = parseFloat(svgEl.getAttribute("width") || "800") || 800;
          h = parseFloat(svgEl.getAttribute("height") || "800") || 800;
        }
      }
      setWidth(Math.round(w));
      setHeight(Math.round(h));
    };
    reader.readAsText(selectedFile);
  };

  const rasterizeSvg = async () => {
    if (!svgContent || !file) return;
    setIsProcessing(true);
    try {
      const targetW = width * scale;
      const targetH = height * scale;

      const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      const img = new Image();
      img.src = url;
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize canvas");

      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(url);

      canvas.toBlob(
        (pngBlob) => {
          if (!pngBlob) return;
          if (pngUrl) URL.revokeObjectURL(pngUrl);
          const out = URL.createObjectURL(pngBlob);
          setPngUrl(out);
          setIsProcessing(false);
        },
        "image/png"
      );
    } catch (e) {
      console.error("SVG rasterization failed:", e);
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!pngUrl || !file) return;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    saveAs(pngUrl, `${baseName}@${scale}x.png`);
  };

  return (
    <div className="tool-workspace">
      {!svgContent ? (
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
            <Layers width={36} height={36} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an SVG vector file</h3>
          <p className="dropzone-hint">
            Supports XML .svg files (up to 50MB) • Renders lossless crisp PNG with alpha transparency
          </p>
          <Button variant="primary" size="md" style={{ marginTop: 14 }}>
            Browse SVG Files
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            accept=".svg,image/svg+xml"
            hidden
          />
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Badge tone="neutral" size="sm" pill>
                  Vector Size: {width} × {height}px
                </Badge>
                <span style={{ color: "var(--text-muted)" }}>→</span>
                <Badge tone="info" size="sm" pill>
                  Rendered: {width * scale} × {height * scale}px ({scale}×)
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFile(null);
                  setSvgContent(null);
                  setPngUrl(null);
                }}
              >
                <Trash2 size={14} style={{ marginRight: 6 }} /> Reset
              </Button>
            </div>

            <div
              className="checkerboard-bg"
              style={{
                position: "relative",
                minHeight: 420,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "var(--radius-20, 20px)",
                border: "1px solid var(--border)",
                overflow: "hidden",
                padding: 24,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pngUrl || `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`}
                alt="SVG Preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: 460,
                  objectFit: "contain",
                }}
              />
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Raster Resolution Scale</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 14 }}>
                Choose resolution multiplier to rasterize scalable vector lines at ultra-crisp Retina and 4K densities.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 20 }}>
                {[1, 2, 4, 8].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScale(s)}
                    style={{
                      padding: "10px 0",
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      border: scale === s ? "2px solid var(--brand)" : "1px solid var(--border)",
                      borderRadius: 8,
                      background: scale === s ? "var(--brand-subtle)" : "var(--surface)",
                      color: scale === s ? "var(--brand)" : "var(--text-secondary)",
                      cursor: "pointer",
                    }}
                  >
                    {s}×
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={rasterizeSvg}
                  loading={isProcessing}
                  disabled={isProcessing}
                >
                  <Layers size={16} style={{ marginRight: 6 }} /> Rasterize to PNG
                </Button>

                {pngUrl && (
                  <Button variant="secondary" size="lg" onClick={handleDownload}>
                    <Download size={16} style={{ marginRight: 6 }} /> Download PNG ({width * scale}×{height * scale})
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
