"use client";

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import {
  Crop,
  Download,
  Trash2,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { consumeWorkflowImages, formatFileSize } from "@/lib/imageWorkflowBridge";

type AspectPreset = "free" | "1:1" | "16:9" | "4:3" | "9:16" | "4:5";
type HandleType = "move" | "nw" | "ne" | "sw" | "se";

interface CropBox {
  x: number; // normalized 0..1
  y: number;
  w: number;
  h: number;
}

const ASPECT_VALUES: Record<AspectPreset, number | null> = {
  free: null,
  "1:1": 1,
  "16:9": 16 / 9,
  "4:3": 4 / 3,
  "9:16": 9 / 16,
  "4:5": 4 / 5,
};

const MIN_NORM = 0.05;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export default function ImageCropperClient() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [stageUrl, setStageUrl] = useState<string | null>(null);
  const [stageW, setStageW] = useState<number>(0);
  const [stageH, setStageH] = useState<number>(0);

  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [aspectPreset, setAspectPreset] = useState<AspectPreset>("free");
  const [crop, setCrop] = useState<CropBox>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });

  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const cropBoxRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    type: HandleType;
    startX: number;
    startY: number;
    startCrop: CropBox;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (stageUrl) URL.revokeObjectURL(stageUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [stageUrl, resultUrl]);

  useLayoutEffect(() => {
    const el = cropBoxRef.current;
    if (!el) return;
    el.style.setProperty("--crop-left", `${crop.x * 100}%`);
    el.style.setProperty("--crop-top", `${crop.y * 100}%`);
    el.style.setProperty("--crop-width", `${crop.w * 100}%`);
    el.style.setProperty("--crop-height", `${crop.h * 100}%`);
  }, [crop]);

  const applyAspectToCrop = useCallback(
    (preset: AspectPreset, wPx: number, hPx: number): CropBox => {
      const ratio = ASPECT_VALUES[preset];
      if (!ratio || wPx <= 0 || hPx <= 0) {
        return { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
      }
      const imgRatio = wPx / hPx;
      let wNorm = 0.84;
      let hNorm = (wNorm * imgRatio) / ratio;
      if (hNorm > 0.84) {
        hNorm = 0.84;
        wNorm = (hNorm * ratio) / imgRatio;
      }
      return {
        x: (1 - wNorm) / 2,
        y: (1 - hNorm) / 2,
        w: wNorm,
        h: hNorm,
      };
    },
    []
  );

  const rebuildStage = useCallback(
    (img: HTMLImageElement, rot: number, fH: boolean, fV: boolean, preset: AspectPreset) => {
      const swap = rot % 180 !== 0;
      const outW = swap ? img.naturalHeight : img.naturalWidth;
      const outH = swap ? img.naturalWidth : img.naturalHeight;

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(fH ? -1 : 1, fV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      canvas.toBlob((blob) => {
        if (!blob) return;
        const nextUrl = URL.createObjectURL(blob);
        setStageUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setStageW(outW);
        setStageH(outH);
        setCrop(applyAspectToCrop(preset, outW, outH));
        setResultBlob(null);
        setResultUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
      }, "image/png");
    },
    [applyAspectToCrop]
  );

  const handleFileSelect = useCallback(
    (selectedFile: File) => {
      if (!selectedFile.type.startsWith("image/") && !selectedFile.name.toLowerCase().endsWith(".svg")) {
        setErrorMessage("Please upload a valid image file (PNG, JPG, WebP, AVIF, GIF, or SVG).");
        return;
      }
      setErrorMessage(null);
      const objUrl = URL.createObjectURL(selectedFile);
      const img = new window.Image();
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        setFile(selectedFile);
        setSourceImg(img);
        setRotation(0);
        setFlipH(false);
        setFlipV(false);
        setAspectPreset("free");
        rebuildStage(img, 0, false, false, "free");
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        setErrorMessage("Could not decode this image file. Please try another format.");
      };
      img.src = objUrl;
    },
    [rebuildStage]
  );

  useEffect(() => {
    consumeWorkflowImages("crop").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        handleFileSelect(res.files[0]);
      }
    });
  }, [handleFileSelect]);

  const handleTransform = (nextRot: number, nextFH: boolean, nextFV: boolean) => {
    if (!sourceImg) return;
    const normalizedRot = ((nextRot % 360) + 360) % 360;
    setRotation(normalizedRot);
    setFlipH(nextFH);
    setFlipV(nextFV);
    rebuildStage(sourceImg, normalizedRot, nextFH, nextFV, aspectPreset);
  };

  const handleAspectSelect = (preset: AspectPreset) => {
    setAspectPreset(preset);
    if (stageW > 0 && stageH > 0) {
      setCrop(applyAspectToCrop(preset, stageW, stageH));
      setResultBlob(null);
    }
  };

  const startDrag = (type: HandleType, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      startCrop: { ...crop },
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragStateRef.current;
    const container = stageContainerRef.current;
    if (!drag || !container || stageW <= 0 || stageH <= 0) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - drag.startX) / rect.width;
    const dy = (e.clientY - drag.startY) / rect.height;
    const sc = drag.startCrop;
    const targetRatio = ASPECT_VALUES[aspectPreset];
    const imgRatio = stageW / stageH;

    if (drag.type === "move") {
      setCrop({
        x: clamp(sc.x + dx, 0, 1 - sc.w),
        y: clamp(sc.y + dy, 0, 1 - sc.h),
        w: sc.w,
        h: sc.h,
      });
      return;
    }

    let left = sc.x;
    let top = sc.y;
    let right = sc.x + sc.w;
    let bottom = sc.y + sc.h;

    if (drag.type === "nw") {
      left = clamp(sc.x + dx, 0, right - MIN_NORM);
      top = clamp(sc.y + dy, 0, bottom - MIN_NORM);
      if (targetRatio) {
        const w = right - left;
        const h = (w * imgRatio) / targetRatio;
        top = bottom - h;
        if (top < 0) {
          top = 0;
          const clampedH = bottom;
          const clampedW = (clampedH * targetRatio) / imgRatio;
          left = right - clampedW;
        }
      }
    } else if (drag.type === "ne") {
      right = clamp(sc.x + sc.w + dx, left + MIN_NORM, 1);
      top = clamp(sc.y + dy, 0, bottom - MIN_NORM);
      if (targetRatio) {
        const w = right - left;
        const h = (w * imgRatio) / targetRatio;
        top = bottom - h;
        if (top < 0) {
          top = 0;
          const clampedH = bottom;
          const clampedW = (clampedH * targetRatio) / imgRatio;
          right = left + clampedW;
        }
      }
    } else if (drag.type === "sw") {
      left = clamp(sc.x + dx, 0, right - MIN_NORM);
      bottom = clamp(sc.y + sc.h + dy, top + MIN_NORM, 1);
      if (targetRatio) {
        const w = right - left;
        const h = (w * imgRatio) / targetRatio;
        bottom = top + h;
        if (bottom > 1) {
          bottom = 1;
          const clampedH = 1 - top;
          const clampedW = (clampedH * targetRatio) / imgRatio;
          left = right - clampedW;
        }
      }
    } else if (drag.type === "se") {
      right = clamp(sc.x + sc.w + dx, left + MIN_NORM, 1);
      bottom = clamp(sc.y + sc.h + dy, top + MIN_NORM, 1);
      if (targetRatio) {
        const w = right - left;
        const h = (w * imgRatio) / targetRatio;
        bottom = top + h;
        if (bottom > 1) {
          bottom = 1;
          const clampedH = 1 - top;
          const clampedW = (clampedH * targetRatio) / imgRatio;
          right = left + clampedW;
        }
      }
    }

    setCrop({
      x: left,
      y: top,
      w: Math.max(MIN_NORM, right - left),
      h: Math.max(MIN_NORM, bottom - top),
    });
  };

  const endDrag = () => {
    dragStateRef.current = null;
  };

  const outPxW = Math.max(1, Math.round(crop.w * stageW));
  const outPxH = Math.max(1, Math.round(crop.h * stageH));

  const applyCropAndExport = async () => {
    if (!stageUrl || stageW <= 0 || stageH <= 0) return;
    setIsProcessing(true);
    try {
      const img = new window.Image();
      img.src = stageUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const sx = Math.round(crop.x * stageW);
      const sy = Math.round(crop.y * stageH);
      const sw = Math.max(1, Math.round(crop.w * stageW));
      const sh = Math.max(1, Math.round(crop.h * stageH));

      const canvas = document.createElement("canvas");
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      if (format === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, sw, sh);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const mimeType =
        format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, mimeType, 0.92)
      );
      if (!blob) throw new Error("Failed to export cropped image");

      const url = URL.createObjectURL(blob);
      setResultUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setResultBlob(blob);
    } catch (err) {
      console.error("Crop export failed:", err);
      setErrorMessage("Failed to export the cropped image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const ext = format === "jpeg" ? "jpg" : format;
    const baseName = file.name.replace(/\.[^.]+$/, "");
    saveAs(resultBlob, `${baseName}-cropped-${outPxW}x${outPxH}.${ext}`);
  };

  const resetAll = () => {
    if (stageUrl) URL.revokeObjectURL(stageUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setFile(null);
    setSourceImg(null);
    setStageUrl(null);
    setResultBlob(null);
    setResultUrl(null);
    setErrorMessage(null);
  };

  const handoffFiles =
    resultBlob && file
      ? [
          {
            blob: resultBlob,
            name: `${file.name.replace(/\.[^.]+$/, "")}-cropped.${
              format === "jpeg" ? "jpg" : format
            }`,
          },
        ]
      : [];

  return (
    <div className="tool-workspace">
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for cropping & rotation"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {errorMessage && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!stageUrl ? (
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
            if (e.dataTransfer.files?.[0]) {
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
            <Crop width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an image to crop &amp; rotate</h3>
          <p className="dropzone-hint">
            Supports JPG, PNG, WebP, AVIF, and GIF — 100% private in your browser
          </p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleFileSelect(e.target.files[0]);
                e.target.value = "";
              }
            }}
            accept="image/*"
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
                    Canvas: {stageW} × {stageH}px
                  </Badge>
                  <span className="text-secondary">→</span>
                  <Badge tone="info" size="sm" pill>
                    Crop: {outPxW} × {outPxH}px
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={resetAll}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="tool-preview-stage crop-stage-wrapper">
                <div
                  ref={stageContainerRef}
                  onPointerMove={onPointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  className="crop-canvas-shell"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={stageUrl}
                    alt="Crop workspace"
                    draggable={false}
                    className="crop-stage-image"
                  />

                  {/* Interactive Crop Box */}
                  <div
                    ref={cropBoxRef}
                    onPointerDown={(e) => startDrag("move", e)}
                    className="crop-selection-box"
                  >
                    {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                      <div
                        key={corner}
                        onPointerDown={(e) => startDrag(corner, e)}
                        className={`crop-handle crop-handle--${corner}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Crop &amp; Transform</h3>

              <div className="flex-col-gap">
                <span className="form-label">Aspect Ratio</span>
                <div className="preset-grid-3">
                  {(["free", "1:1", "16:9", "4:3", "9:16", "4:5"] as AspectPreset[]).map(
                    (preset) => (
                      <Button
                        key={preset}
                        type="button"
                        variant={aspectPreset === preset ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => handleAspectSelect(preset)}
                      >
                        {preset === "free" ? "Free" : preset}
                      </Button>
                    )
                  )}
                </div>
              </div>

              <div className="flex-col-gap">
                <span className="form-label">Rotate &amp; Flip</span>
                <div className="preset-grid-4">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleTransform(rotation - 90, flipH, flipV)}
                    title="Rotate 90° Left"
                    aria-label="Rotate 90 degrees left"
                  >
                    <RotateCcw size={15} />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleTransform(rotation + 90, flipH, flipV)}
                    title="Rotate 90° Right"
                    aria-label="Rotate 90 degrees right"
                  >
                    <RotateCw size={15} />
                  </Button>
                  <Button
                    type="button"
                    variant={flipH ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => handleTransform(rotation, !flipH, flipV)}
                    title="Flip Horizontal"
                    aria-label="Flip horizontally"
                  >
                    <FlipHorizontal2 size={15} />
                  </Button>
                  <Button
                    type="button"
                    variant={flipV ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => handleTransform(rotation, flipH, !flipV)}
                    title="Flip Vertical"
                    aria-label="Flip vertically"
                  >
                    <FlipVertical2 size={15} />
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setAspectPreset("free");
                    handleTransform(0, false, false);
                  }}
                >
                  <RefreshCw size={14} className="notice-icon" /> Reset Transform &amp; Crop
                </Button>
              </div>

              <div className="flex-col-gap">
                <span className="form-label">Output Format</span>
                <SegmentedControl
                  value={format}
                  onValueChange={(val) => {
                    setFormat(val as "png" | "jpeg" | "webp");
                    setResultBlob(null);
                  }}
                  fullWidth
                  options={[
                    { value: "png", label: "PNG" },
                    { value: "jpeg", label: "JPG" },
                    { value: "webp", label: "WEBP" },
                  ]}
                />
              </div>

              <div className="sidebar-actions-group">
                {resultBlob ? (
                  <>
                    <Button variant="primary" size="lg" type="button" onClick={handleDownload}>
                      <Download size={16} className="notice-icon" /> Download ({formatFileSize(resultBlob.size)})
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      type="button"
                      onClick={applyCropAndExport}
                      loading={isProcessing}
                      disabled={isProcessing}
                    >
                      <Crop size={16} className="notice-icon" /> Re-apply Crop
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    onClick={applyCropAndExport}
                    loading={isProcessing}
                    disabled={isProcessing}
                  >
                    <Crop size={16} className="notice-icon" /> Apply Crop &amp; Export
                  </Button>
                )}
              </div>
            </div>

            {handoffFiles.length > 0 && (
              <NextActionsPanel
                files={handoffFiles}
                sourceTool="image-cropper"
                sourceToolLabel="Image Cropper & Rotator"
                primaryActionKey="compress"
                secondaryActionKeys={["resize", "webp", "jpg", "png", "removebg"]}
                originalBytes={file?.size}
                processedBytes={resultBlob?.size}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
