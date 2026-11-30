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

const SUPPORTED_TYPES = ["image/png", "image/webp", "image/gif", "image/jpeg"];

interface CompressImagesClientProps {
  embedded?: boolean;
}

export default function CompressImagesClient({ embedded = false }: CompressImagesClientProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [quality, setQuality] = useState<number>(75);
  const [isLossless, setIsLossless] = useState<boolean>(false);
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
    const valid = newRawFiles.filter((f) => SUPPORTED_TYPES.includes(f.type));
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
    (file: File, qual: number, lossless: boolean): Promise<ProcessedFile> => {
      return new Promise((resolve, reject) => {
        const img = new window.Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
          URL.revokeObjectURL(url);
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas context is null"));
            return;
          }

          if (file.type === "image/png") {
            ctx.drawImage(img, 0, 0);
            if (lossless) {
              canvas.toBlob(
                (blob) => {
                  if (blob) {
                    resolve({ blob, name: file.name, size: blob.size });
                  } else {
                    reject(new Error("Failed to compress PNG"));
                  }
                },
                "image/png"
              );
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
                resolve({ blob, name: file.name, size: blob.size });
              } catch {
                canvas.toBlob(
                  (blob) => {
                    if (blob) resolve({ blob, name: file.name, size: blob.size });
                    else reject(new Error("Failed to compress PNG"));
                  },
                  "image/png"
                );
              }
            }
          } else if (file.type === "image/webp") {
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  resolve({ blob, name: file.name, size: blob.size });
                } else {
                  reject(new Error("Failed to compress WebP"));
                }
              },
              "image/webp",
              lossless ? 1 : qual / 100
            );
          } else {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  resolve({ blob, name: file.name, size: blob.size });
                } else {
                  reject(new Error("Failed to compress JPEG"));
                }
              },
              "image/jpeg",
              lossless ? 1 : qual / 100
            );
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
        const processed = await compressSingleImage(files[i].file, quality, isLossless);
        results.push(processed);
      } catch (err) {
        console.error("Compression failed for:", files[i].file.name, err);
      }
      setProgress(Math.floor(((i + 1) / total) * 100));
    }

    setProcessedFiles(results);
    setIsProcessing(false);
    setIsProcessed(results.length > 0);
  }, [files, quality, isLossless, compressSingleImage]);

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
            accept=".png,.webp,.gif,.jpeg,.jpg"
            hidden
          />
          <div className="dropzone-icon-box">
            <UploadCloud width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Drag & drop images to compress</h3>
          <p className="dropzone-hint">
            Lossless and quantizing compression for PNG, WebP, JPEG, and GIF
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
                  accept=".png,.webp,.gif,.jpeg,.jpg"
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">
                    Total Savings
                  </span>
                  <span className="text-xs font-bold text-success flex items-center gap-1">
                    <TrendingDown size={14} /> -{totalSavings.percent}%
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-text-primary">
                  {formatFileSize(totalSavings.diffBytes)} Saved
                </div>
                <div className="text-xs text-text-secondary">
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
                secondaryActionKeys={["resize", "jpg", "png", "pdf", "removebg"]}
                originalBytes={totalOriginalBytes}
                processedBytes={totalCompressedBytes}
              />
            )}

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Compression Settings</h3>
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
