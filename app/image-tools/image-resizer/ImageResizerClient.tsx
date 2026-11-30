"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { Crop, Download, Trash2, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import {
  consumeWorkflowImages,
  formatFileSize,
} from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";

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
  const [resizedBlob, setResizedBlob] = useState<Blob | null>(null);

  // Workflow bridge import tracking
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resizedUrl) URL.revokeObjectURL(resizedUrl);
    };
  }, [previewUrl, resizedUrl]);

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resizedUrl) URL.revokeObjectURL(resizedUrl);

    setFile(selectedFile);
    setResizedUrl(null);
    setResizedBlob(null);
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
  }, [previewUrl, resizedUrl]);

  // Check for incoming workflow files on mount
  useEffect(() => {
    consumeWorkflowImages("resize").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        handleFileSelect(res.files[0]);
      }
    });
  }, [handleFileSelect]);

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
          setResizedBlob(blob);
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

  const resizedHandoffFiles =
    resizedBlob && file
      ? [
          {
            blob: resizedBlob,
            name: `${file.name.replace(/\.[^.]+$/, "")}-${targetW}x${targetH}.${
              format === "jpeg" ? "jpg" : format
            }`,
          },
        ]
      : [];

  return (
    <div className="tool-client-card">
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for resizing"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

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
          <Button variant="primary" size="md">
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
            <div className="flex-row-between">
              <div className="flex-align-gap-sm">
                <Badge tone="neutral" size="sm" pill>
                  Original: {origW} × {origH}px {file ? `(${formatFileSize(file.size)})` : ""}
                </Badge>
                <span className="text-secondary">→</span>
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
                  setResizedBlob(null);
                }}
              >
                <Trash2 size={14} className="notice-icon" /> Reset
              </Button>
            </div>

            <div className="tool-preview-stage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resizedUrl || previewUrl}
                alt="Preview"
                className="tool-preview-img"
              />
            </div>
          </div>

          {/* Right Controls Panel */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Dimensions</h3>

              <div className="flex-col-gap">
                <div>
                  <label className="form-label">
                    Width (pixels)
                  </label>
                  <input
                    type="number"
                    value={targetW}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    min={1}
                    max={16000}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">
                    Height (pixels)
                  </label>
                  <input
                    type="number"
                    value={targetH}
                    onChange={(e) => handleHeightChange(Number(e.target.value))}
                    min={1}
                    max={16000}
                    className="form-input"
                  />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setLockRatio(!lockRatio)}
                  className={`ratio-toggle-btn ${lockRatio ? "text-brand" : "text-secondary"}`}
                >
                  {lockRatio ? <Lock size={16} /> : <Unlock size={16} />}
                  <span>{lockRatio ? "Aspect ratio locked" : "Aspect ratio unlocked"}</span>
                </Button>
              </div>

              {/* Percentage Presets */}
              <div className="tool-seo-section">
                <span className="form-label">
                  Quick Percentage Scaling
                </span>
                <div className="preset-grid-4">
                  {[25, 50, 75, 200].map((pct) => (
                    <Button
                      key={pct}
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setScalePreset(pct)}
                      className="preset-btn"
                    >
                      {pct}%
                    </Button>
                  ))}
                </div>
              </div>

              {/* Export Format */}
              <div className="tool-seo-section">
                <span className="form-label">
                  Output Format
                </span>
                <div className="preset-grid-3">
                  {(["png", "jpeg", "webp"] as const).map((fmt) => (
                    <Button
                      key={fmt}
                      type="button"
                      variant={format === fmt ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setFormat(fmt)}
                      className={`preset-btn ${format === fmt ? "active" : ""}`}
                    >
                      {fmt === "jpeg" ? "JPG" : fmt.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex-col-gap">
                {resizedUrl ? (
                  <>
                    <Button variant="primary" size="lg" onClick={handleDownload}>
                      <Download size={16} className="notice-icon" /> Download Resized Image
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={processResize}
                      loading={isProcessing}
                      disabled={isProcessing}
                    >
                      <Crop size={16} className="notice-icon" /> Re-apply Size
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={processResize}
                    loading={isProcessing}
                    disabled={isProcessing}
                  >
                    <Crop size={16} className="notice-icon" /> Apply New Size
                  </Button>
                )}
              </div>
            </div>

            {/* Next Actions Connected Workflow Panel */}
            {resizedHandoffFiles.length > 0 && (
              <NextActionsPanel
                files={resizedHandoffFiles}
                sourceTool="resize"
                sourceToolLabel="Image Resizer"
                primaryActionKey="compress"
                secondaryActionKeys={["webp", "jpg", "png", "removebg"]}
                originalBytes={file?.size}
                processedBytes={resizedBlob?.size}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
