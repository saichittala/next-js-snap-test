"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { Layers, Download, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";

function parseSvgDimension(rawAttr: string | null): number | null {
  if (!rawAttr || rawAttr.includes("%")) return null;
  const val = parseFloat(rawAttr);
  return Number.isFinite(val) && val > 0 ? val : null;
}

export default function SvgToPngClient() {
  const [file, setFile] = useState<File | null>(null);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(2);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (pngUrl) URL.revokeObjectURL(pngUrl);
    };
  }, [pngUrl]);

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith(".svg") && selectedFile.type !== "image/svg+xml") {
      setErrorMessage("Please select a valid .svg vector file.");
      return;
    }
    setErrorMessage(null);
    if (pngUrl) URL.revokeObjectURL(pngUrl);

    setFile(selectedFile);
    setPngUrl(null);
    setPngBlob(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setSvgContent(text);

      // Parse width/height from SVG safely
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
          w = parseSvgDimension(svgEl.getAttribute("width")) ?? 800;
          h = parseSvgDimension(svgEl.getAttribute("height")) ?? 800;
        }
      }
      setWidth(Math.max(1, Math.round(w)));
      setHeight(Math.max(1, Math.round(h)));
    };
    reader.onerror = () => {
      setErrorMessage("Could not read this SVG file.");
    };
    reader.readAsText(selectedFile);
  }, [pngUrl]);

  useEffect(() => {
    consumeWorkflowImages("svgtopng").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        handleFileSelect(res.files[0]);
      }
    });
  }, [handleFileSelect]);

  const rasterizeSvg = async () => {
    if (!svgContent || !file) return;
    setIsProcessing(true);
    setErrorMessage(null);
    let url: string | null = null;
    try {
      const targetW = width * scale;
      const targetH = height * scale;

      const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
      url = URL.createObjectURL(blob);

      const img = new Image();
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error("Could not render this SVG markup."));
      });

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize canvas");

      ctx.drawImage(img, 0, 0, targetW, targetH);

      const outBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!outBlob) throw new Error("Failed to rasterize SVG to PNG.");
      if (pngUrl) URL.revokeObjectURL(pngUrl);
      const out = URL.createObjectURL(outBlob);
      setPngUrl(out);
      setPngBlob(outBlob);
    } catch (e) {
      console.error("SVG rasterization failed:", e);
      setErrorMessage(e instanceof Error ? e.message : "Failed to rasterize SVG.");
    } finally {
      if (url) URL.revokeObjectURL(url);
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
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for PNG rasterization"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {errorMessage && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!svgContent ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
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
                secondaryActionKeys={["resize", "webp", "favicon", "removebg"]}
                processedBytes={pngBlob?.size}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
