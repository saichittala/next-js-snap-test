"use client";

import React, { useState, useRef, useEffect } from "react";
import { saveAs } from "file-saver";
import { Layers, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";

export default function SvgToPngClient() {
  const [file, setFile] = useState<File | null>(null);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(2);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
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
    setPngBlob(null);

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
        (outBlob) => {
          if (!outBlob) return;
          if (pngUrl) URL.revokeObjectURL(pngUrl);
          const out = URL.createObjectURL(outBlob);
          setPngUrl(out);
          setPngBlob(outBlob);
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

  const renderedHandoffFiles =
    pngBlob && file
      ? [
          {
            blob: pngBlob,
            name: `${file.name.replace(/\.[^.]+$/, "")}@${scale}x.png`,
          },
        ]
      : [];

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
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <div className="dropzone-icon-box">
            <Layers width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an SVG file</h3>
          <p className="dropzone-hint">
            Supports .svg files (up to 50MB) • Transparent PNG export up to 8×
          </p>
          <Button variant="primary" size="md" type="button">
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
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <Badge tone="neutral" size="sm" pill>
                    Vector: {width} × {height}px
                  </Badge>
                  <span className="text-secondary">→</span>
                  <Badge tone="info" size="sm" pill>
                    Output: {width * scale} × {height * scale}px ({scale}×)
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setSvgContent(null);
                    setPngUrl(null);
                    setPngBlob(null);
                  }}
                >
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="checkerboard-bg tool-preview-stage">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pngUrl || `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`}
                  alt="SVG Preview"
                  className="tool-preview-img"
                />
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Raster Resolution Scale</h3>
              <p className="contact-desc">
                Choose resolution multiplier to rasterize scalable vector lines at ultra-crisp Retina and 4K densities.
              </p>

              <SegmentedControl
                value={String(scale)}
                onValueChange={(val) => setScale(Number(val))}
                fullWidth
                options={[
                  { value: "1", label: "1×" },
                  { value: "2", label: "2×" },
                  { value: "4", label: "4×" },
                  { value: "8", label: "8×" },
                ]}
              />

              <div className="sidebar-actions-group">
                {pngUrl ? (
                  <>
                    <Button variant="primary" size="lg" type="button" onClick={handleDownload}>
                      <Download size={16} className="notice-icon" /> Download PNG ({width * scale}×{height * scale})
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      type="button"
                      onClick={rasterizeSvg}
                      loading={isProcessing}
                      disabled={isProcessing}
                    >
                      <Layers size={16} className="notice-icon" /> Re-rasterize
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    onClick={rasterizeSvg}
                    loading={isProcessing}
                    disabled={isProcessing}
                  >
                    <Layers size={16} className="notice-icon" /> Rasterize to PNG
                  </Button>
                )}
              </div>
            </div>

            {renderedHandoffFiles.length > 0 && (
              <NextActionsPanel
                files={renderedHandoffFiles}
                sourceTool="svgtopng"
                sourceToolLabel="SVG to PNG Converter"
                primaryActionKey="compress"
                secondaryActionKeys={["resize", "webp", "removebg"]}
                processedBytes={pngBlob?.size}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
