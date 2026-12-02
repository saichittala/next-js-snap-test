"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import UPNG from "upng-js";
import { Trash2, UploadCloud, CheckCircle2, TrendingDown } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Slider } from "@/components/arc/slider/slider";
import { Checkbox } from "@/components/arc/checkbox/checkbox";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import {
  consumeWorkflowImages,
  formatFileSize,
  calculateSavings,
} from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { PreviewCardAction } from "@/components/image-tools/PreviewCardAction";

interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
}

interface ProcessedFile {
  blob: Blob;
  name: string;
  size: number;
}

const SUPPORTED_TYPES = [
  "image/png",
  "image/webp",
  "image/gif",
  "image/jpeg",
  "image/avif",
  "image/bmp",
  "image/svg+xml",
];

function isSupportedImage(file: File): boolean {
  if (SUPPORTED_TYPES.includes(file.type)) return true;
  const lower = file.name.toLowerCase();
  return [".png", ".webp", ".gif", ".jpg", ".jpeg", ".avif", ".bmp", ".svg"].some((ext) =>
    lower.endsWith(ext)
  );
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

function replaceExt(name: string, nextExt: string): string {
  return name.replace(/\.[^/.]+$/, "") + nextExt;
}

interface CompressImagesClientProps {
  embedded?: boolean;
}

export default function CompressImagesClient({ embedded = false }: CompressImagesClientProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [quality, setQuality] = useState<number>(75);
  const [isLossless, setIsLossless] = useState<boolean>(false);
  const [compressionMode, setCompressionMode] = useState<"quality" | "target-kb">("quality");
  const [targetKb, setTargetKb] = useState<number>(100);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isProcessed, setIsProcessed] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);

  // Workflow bridge import tracking
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<UploadedFile[]>([]);
  filesRef.current = files;

  const addFiles = useCallback((newRawFiles: File[]) => {
    const valid = newRawFiles.filter(isSupportedImage);
    if (valid.length === 0) return;

    const uploadedList: UploadedFile[] = valid.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setFiles((prev) => [...prev, ...uploadedList]);
    setIsProcessed(false);
    setHasDownloaded(false);
  }, []);

  // Check for incoming workflow files on mount
  useEffect(() => {
    consumeWorkflowImages("compress").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        addFiles(res.files);
      }
    });
  }, [addFiles]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const deleteFile = useCallback((index: number) => {
    setFiles((prev) => {
      const target = prev[index];
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
    setProcessedFiles([]);
    setIsProcessed(false);
    setProgress(0);
    setHasDownloaded(false);
  }, []);

  const resetState = useCallback(() => {
    filesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setFiles([]);
    setProcessedFiles([]);
    setProgress(0);
    setIsProcessed(false);
    setHasDownloaded(false);
  }, []);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const compressSingleImage = useCallback(
    (
      file: File,
      qual: number,
      lossless: boolean,
      mode: "quality" | "target-kb",
      maxKb: number
    ): Promise<ProcessedFile> => {
      return new Promise((resolve, reject) => {
        const img = new window.Image();
        const url = URL.createObjectURL(file);

        img.onload = async () => {
          URL.revokeObjectURL(url);
          try {
            const origW = img.naturalWidth || img.width || 800;
            const origH = img.naturalHeight || img.height || 800;

            if (mode === "target-kb") {
              const targetBytes = Math.max(5 * 1024, maxKb * 1024);
              const isWebp = file.type === "image/webp" || file.name.toLowerCase().endsWith(".webp");
              const mime = isWebp ? "image/webp" : "image/jpeg";
              const outName = isWebp
                ? replaceExt(file.name, ".webp")
                : file.type === "image/jpeg" || file.name.toLowerCase().match(/\.jpe?g$/)
                ? file.name
                : replaceExt(file.name, ".jpg");

              let bestBlob: Blob | null = null;
              let scale = 1;

              for (let s = 0; s < 6; s++) {
                const w = Math.max(32, Math.round(origW * scale));
                const h = Math.max(32, Math.round(origH * scale));
                const canvas = document.createElement("canvas");
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext("2d");
                if (!ctx) throw new Error("Canvas context is null");

                if (mime === "image/jpeg") {
                  ctx.fillStyle = "#FFFFFF";
                  ctx.fillRect(0, 0, w, h);
                }
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";
                ctx.drawImage(img, 0, 0, w, h);

                let lo = 0.08;
                let hi = 0.95;
                let fitAtScale: Blob | null = null;

                for (let iter = 0; iter < 6; iter++) {
                  const mid = (lo + hi) / 2;
                  const candidate = await canvasToBlob(canvas, mime, mid);
                  if (!candidate) break;
                  if (!bestBlob || candidate.size < bestBlob.size) {
                    bestBlob = candidate;
                  }
                  if (candidate.size <= targetBytes) {
                    fitAtScale = candidate;
                    lo = mid;
                  } else {
                    hi = mid;
                  }
                }

                if (fitAtScale) {
                  resolve({ blob: fitAtScale, name: outName, size: fitAtScale.size });
                  return;
                }
                scale *= 0.8;
              }

              if (bestBlob) {
                resolve({ blob: bestBlob, name: outName, size: bestBlob.size });
                return;
              }
              throw new Error("Could not compress image to target size");
            }

            const canvas = document.createElement("canvas");
            canvas.width = origW;
            canvas.height = origH;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              reject(new Error("Canvas context is null"));
              return;
            }

            if (file.type === "image/png" || file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
              ctx.drawImage(img, 0, 0, origW, origH);
              const outName = file.name.toLowerCase().endsWith(".svg")
                ? replaceExt(file.name, ".png")
                : file.name;
              if (lossless) {
                const blob = await canvasToBlob(canvas, "image/png");
                if (blob) resolve({ blob, name: outName, size: blob.size });
                else reject(new Error("Failed to compress PNG"));
              } else {
                try {
                  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                  const colors = Math.max(16, Math.floor((qual / 100) * 256));
                  const pngBuffer = UPNG.encode(
                    [imgData.data.buffer as ArrayBuffer],
                    canvas.width,
                    canvas.height,
                    colors
                  );
                  const blob = new Blob([pngBuffer], { type: "image/png" });
                  resolve({ blob, name: outName, size: blob.size });
                } catch {
                  const blob = await canvasToBlob(canvas, "image/png");
                  if (blob) resolve({ blob, name: outName, size: blob.size });
                  else reject(new Error("Failed to compress PNG"));
                }
              }
            } else if (file.type === "image/webp") {
              ctx.drawImage(img, 0, 0, origW, origH);
              const blob = await canvasToBlob(canvas, "image/webp", lossless ? 1 : qual / 100);
              if (blob) resolve({ blob, name: file.name, size: blob.size });
              else reject(new Error("Failed to compress WebP"));
            } else {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, 0, origW, origH);
              const outName = file.name.toLowerCase().match(/\.(jpe?g)$/)
                ? file.name
                : replaceExt(file.name, ".jpg");
              const blob = await canvasToBlob(canvas, "image/jpeg", lossless ? 1 : qual / 100);
              if (blob) resolve({ blob, name: outName, size: blob.size });
              else reject(new Error("Failed to compress JPEG"));
            }
          } catch (err) {
            reject(err);
          }
        };

        img.onerror = (err) => {
          URL.revokeObjectURL(url);
          reject(err);
        };

        img.src = url;
      });
    },
    []
  );

  const processImages = useCallback(async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setProgress(0);

    const results: ProcessedFile[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      try {
        const processed = await compressSingleImage(
          files[i].file,
          quality,
          isLossless,
          compressionMode,
          targetKb
        );
        results.push(processed);
      } catch (err) {
        console.error("Compression failed for:", files[i].file.name, err);
      }
      setProgress(Math.floor(((i + 1) / total) * 100));
    }

    setProcessedFiles(results);
    setIsProcessing(false);
    setIsProcessed(results.length > 0);
  }, [files, quality, isLossless, compressionMode, targetKb, compressSingleImage]);

  // Auto-compress files immediately upon upload to eliminate manual steps
  useEffect(() => {
    if (files.length > 0 && !isProcessed && !isProcessing) {
      processImages();
    }
  }, [files, isProcessed, isProcessing, processImages]);

  const downloadProcessedFiles = useCallback(async () => {
    if (processedFiles.length === 0) return;

    if (processedFiles.length === 1) {
      const file = processedFiles[0];
      saveAs(file.blob, `compressed_${file.name}`);
    } else {
      const zip = new JSZip();
      for (const file of processedFiles) {
        zip.file(`compressed_${file.name}`, file.blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "compressed-images.zip");
    }

    setHasDownloaded(true);
    // Keep images active so user can seamlessly take next actions!
  }, [processedFiles]);

  const handleDownloadSingle = (file: ProcessedFile) => {
    saveAs(file.blob, `compressed_${file.name}`);
    setHasDownloaded(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const totalOriginalBytes = files.reduce((acc, curr) => acc + curr.file.size, 0);
  const totalCompressedBytes = processedFiles.reduce((acc, curr) => acc + curr.size, 0);
  const totalSavings = calculateSavings(totalOriginalBytes, totalCompressedBytes);

  // Files formatted for workflow bridge handoff
  const compressedHandoffFiles = processedFiles.map((p) => ({
    blob: p.blob,
    name: p.name,
  }));

  return (
    <div className={embedded ? "tool-embedded-wrapper" : "tool-workspace"}>
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Compressed image"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {files.length === 0 ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            multiple
            onChange={handleFileInputChange}
            accept=".png,.webp,.gif,.jpeg,.jpg,.avif,.bmp,.svg"
            hidden
          />
          <div className="dropzone-icon-box">
            <UploadCloud width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Drop images to compress</h3>
          <p className="dropzone-hint">
            Supports PNG, JPG, WebP, AVIF, SVG, and GIF — Quality or exact Target KB
          </p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <h3>{isProcessing ? "Compressing Images…" : `Images (${files.length})`}</h3>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                >
                  Add More
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  onChange={handleFileInputChange}
                  accept=".png,.webp,.gif,.jpeg,.jpg,.avif,.bmp,.svg"
                  hidden
                />
              </div>

              <div className="preview-grid">
                {files.map((item, index) => {
                  const processed = processedFiles[index];
                  const cardSavings =
                    processed && item.file.size > 0
                      ? calculateSavings(item.file.size, processed.size)
                      : null;

                  return (
                    <div key={item.id} className="preview-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.previewUrl} alt={item.file.name} className="preview-thumb" />

                      {cardSavings && cardSavings.isSmaller && (
                        <div className="preview-card-savings-pill">
                          -{cardSavings.percent}%
                        </div>
                      )}

                      <Tooltip content="Remove file">
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          className="preview-delete-btn"
                          onClick={() => deleteFile(index)}
                          aria-label={`Remove ${item.file.name}`}
                        >
                          <Trash2 width={14} height={14} />
                        </Button>
                      </Tooltip>

                      {processed && (
                        <PreviewCardAction
                          file={{
                            blob: processed.blob,
                            name: `compressed_${processed.name}`,
                          }}
                          sourceTool="compress"
                          sourceToolLabel="Image Compressor"
                          onDownload={() => handleDownloadSingle(processed)}
                          primaryAction={{
                            key: "webp",
                            label: "WebP",
                            icon: "webp",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            {isProcessing && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Progress</h3>
                <Progress value={progress} label="Compression progress" showValue />
              </div>
            )}

            {/* Total Compression Savings Card */}
            {isProcessed && totalSavings && totalSavings.isSmaller && (
              <div className="sidebar-card">
                <div className="flex-row-between">
                  <span className="text-sm font-bold text-secondary">
                    Total Savings
                  </span>
                  <span className="text-sm font-bold text-success flex-align-center">
                    <TrendingDown size={14} /> -{totalSavings.percent}%
                  </span>
                </div>
                <div className="text-2xl font-bold text-foreground">
                  {formatFileSize(totalSavings.diffBytes)} Saved
                </div>
                <div className="text-sm text-secondary">
                  {formatFileSize(totalOriginalBytes)} → {formatFileSize(totalCompressedBytes)}
                </div>
              </div>
            )}

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Download</h3>
              <div className="sidebar-actions-group">
                {!isProcessed ? (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={processImages}
                    disabled={isProcessing}
                    loading={isProcessing}
                    type="button"
                  >
                    Compress Images
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={downloadProcessedFiles}
                      type="button"
                      className="w-full"
                    >
                      {hasDownloaded ? (
                        <>
                          <CheckCircle2 size={16} />
                          <span>Download Again ({processedFiles.length})</span>
                        </>
                      ) : (
                        `Download All Compressed (${processedFiles.length})`
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={resetState}
                      type="button"
                    >
                      Reset / Clear
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Next Actions Connected Workflow Panel */}
            {isProcessed && processedFiles.length > 0 && (
              <NextActionsPanel
                files={compressedHandoffFiles}
                sourceTool="compress"
                sourceToolLabel="Image Compressor"
                primaryActionKey="webp"
                secondaryActionKeys={["resize", "crop", "jpg", "png", "pdf", "removebg"]}
                originalBytes={totalOriginalBytes}
                processedBytes={totalCompressedBytes}
              />
            )}

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Compression Settings</h3>

              <div className="flex-col-gap">
                <span className="form-label">Compression Mode</span>
                <SegmentedControl
                  value={compressionMode}
                  onValueChange={(val) => {
                    setCompressionMode(val as "quality" | "target-kb");
                    setIsProcessed(false);
                  }}
                  fullWidth
                  options={[
                    { value: "quality", label: "Quality %" },
                    { value: "target-kb", label: "Target Size (KB)" },
                  ]}
                />
              </div>

              {compressionMode === "quality" ? (
                <>
                  <Checkbox
                    label="Lossless Compression"
                    description="Keep exact pixels with zero visible compression artifacts."
                    checked={isLossless}
                    onCheckedChange={(checked) => {
                      setIsLossless(checked === true);
                      setIsProcessed(false);
                    }}
                  />

                  {!isLossless && (
                    <div className="slider-wrapper">
                      <Slider
                        label="Quality Target"
                        value={quality}
                        onValueChange={(val) => {
                          setQuality(typeof val === "number" ? val : val[0]);
                          setIsProcessed(false);
                        }}
                        min={10}
                        max={100}
                        step={1}
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="flex-col-gap">
                  <span className="form-label">Quick Size Presets</span>
                  <div className="preset-grid-4">
                    {[20, 50, 100, 200].map((kb) => (
                      <Button
                        key={kb}
                        type="button"
                        variant={targetKb === kb ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => {
                          setTargetKb(kb);
                          setIsProcessed(false);
                        }}
                      >
                        {kb} KB
                      </Button>
                    ))}
                  </div>
                  <label className="form-label" htmlFor="compress-target-kb">
                    Exact Max Size (KB)
                  </label>
                  <div className="target-kb-input-row">
                    <input
                      id="compress-target-kb"
                      type="number"
                      min={5}
                      max={10000}
                      value={targetKb}
                      onChange={(e) => {
                        setTargetKb(Math.max(5, Number(e.target.value) || 5));
                      }}
                      className="form-input"
                    />
                    <span className="target-kb-unit">KB</span>
                  </div>
                </div>
              )}

              {isProcessed && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={processImages}
                  disabled={isProcessing}
                  loading={isProcessing}
                  type="button"
                >
                  Re-compress with New Settings
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
