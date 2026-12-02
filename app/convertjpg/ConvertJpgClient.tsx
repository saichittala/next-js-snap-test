"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { Slider } from "@/components/arc/slider/slider";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";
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
  originalSize: number;
  processedSize: number;
}

const SUPPORTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif", "image/bmp", "image/svg+xml"];

function isSupportedImage(file: File): boolean {
  if (SUPPORTED_TYPES.includes(file.type)) return true;
  const lower = file.name.toLowerCase();
  return [".png", ".webp", ".gif", ".jpg", ".jpeg", ".avif", ".bmp", ".svg"].some((ext) => lower.endsWith(ext));
}

function getOutputName(name: string): string {
  return name.replace(/\.[^/.]+$/, "") + "_converted.jpg";
}

interface ConvertJpgClientProps {
  embedded?: boolean;
}

export default function ConvertJpgClient({ embedded = false }: ConvertJpgClientProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [autoDownloadSeconds, setAutoDownloadSeconds] = useState<number>(5);
  const [autoDownloadActive, setAutoDownloadActive] = useState<boolean>(false);
  const [autoDownloadCancelled, setAutoDownloadCancelled] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // In-place Quick Compress state
  const [showQuickCompress, setShowQuickCompress] = useState<boolean>(false);
  const [quickQuality, setQuickQuality] = useState<number>(80);

  // Workflow bridge import tracking
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoDownloadIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const filesRef = useRef<UploadedFile[]>([]);
  filesRef.current = files;

  const clearTimer = useCallback(() => {
    if (autoDownloadIntervalRef.current) {
      clearInterval(autoDownloadIntervalRef.current);
      autoDownloadIntervalRef.current = null;
    }
  }, []);

  const addFiles = useCallback(
    (newFiles: File[]) => {
      const valid = newFiles.filter(isSupportedImage);
      if (valid.length === 0) return;

      clearTimer();
      setAutoDownloadActive(false);

      const uploadedList: UploadedFile[] = valid.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
      }));

      setFiles((prev) => [...prev, ...uploadedList]);
      setProcessedFiles([]);
      setProgress(0);
    },
    [clearTimer]
  );

  // Check for incoming workflow files on mount
  useEffect(() => {
    consumeWorkflowImages("jpg").then((res) => {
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

  const deleteFile = useCallback(
    (index: number) => {
      clearTimer();
      setAutoDownloadActive(false);
      setFiles((prev) => {
        const target = prev[index];
        if (target) {
          URL.revokeObjectURL(target.previewUrl);
        }
        return prev.filter((_, i) => i !== index);
      });
      setProcessedFiles([]);
      setProgress(0);
    },
    [clearTimer]
  );

  useEffect(() => {
    return () => {
      clearTimer();
      filesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [clearTimer]);

  const convertImage = (file: File, quality = 0.85): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width || 800;
        canvas.height = img.naturalHeight || img.height || 800;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context is null"));
          return;
        }

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Canvas toBlob failed"));
            }
          },
          "image/jpeg",
          quality
        );
      };

      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };

      img.src = url;
    });
  };

  const triggerAutoDownload = useCallback(
    (items: ProcessedFile[]) => {
      clearTimer();
      setAutoDownloadSeconds(5);
      setAutoDownloadActive(true);
      setAutoDownloadCancelled(false);

      let countdown = 5;

      autoDownloadIntervalRef.current = setInterval(() => {
        countdown -= 1;
        setAutoDownloadSeconds(countdown);

        if (countdown <= 0) {
          clearTimer();
          setAutoDownloadActive(false);

          if (items.length === 1) {
            saveAs(items[0].blob, getOutputName(items[0].name));
          } else if (items.length > 1) {
            const zip = new JSZip();
            items.forEach((item) => zip.file(getOutputName(item.name), item.blob));
            zip.generateAsync({ type: "blob" }).then((content) => {
              saveAs(content, "snapimg-converted-images.zip");
            });
          }
        }
      }, 1000);
    },
    [clearTimer]
  );

  const manualDownload = () => {
    clearTimer();
    setAutoDownloadCancelled(true);
    setAutoDownloadActive(false);

    if (processedFiles.length === 1) {
      saveAs(processedFiles[0].blob, getOutputName(processedFiles[0].name));
    } else if (processedFiles.length > 1) {
      const zip = new JSZip();
      processedFiles.forEach((item) => zip.file(getOutputName(item.name), item.blob));
      zip.generateAsync({ type: "blob" }).then((content) => {
        saveAs(content, "snapimg-converted-images.zip");
      });
    }
  };

  const handleDownloadSingle = (file: ProcessedFile) => {
    clearTimer();
    setAutoDownloadCancelled(true);
    setAutoDownloadActive(false);
    saveAs(file.blob, getOutputName(file.name));
  };

  // Convert files automatically or when quickQuality changes
  useEffect(() => {
    if (files.length === 0) return;

    let cancelled = false;

    const process = async () => {
      setIsProcessing(true);
      setProgress(0);

      const total = files.length;
      const processedList: ProcessedFile[] = [];

      for (let i = 0; i < total; i++) {
        if (cancelled) return;
        const current = files[i].file;
        try {
          const blob = await convertImage(current, quickQuality / 100);
          processedList.push({
            blob,
            name: current.name,
            originalSize: current.size,
            processedSize: blob.size,
          });
        } catch (err) {
          console.error("Conversion error:", current.name, err);
        }
        if (!cancelled) {
          setProgress(Math.floor(((i + 1) / total) * 100));
        }
      }

      if (!cancelled) {
        setProcessedFiles(processedList);
        setIsProcessing(false);
        if (processedList.length > 0 && !showQuickCompress) {
          triggerAutoDownload(processedList);
        }
      }
    };

    process();

    return () => {
      cancelled = true;
    };
  }, [files, quickQuality, triggerAutoDownload, showQuickCompress]);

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
  const totalProcessedBytes = processedFiles.reduce((acc, curr) => acc + curr.processedSize, 0);

  // Files formatted for workflow bridge handoff
  const convertedHandoffFiles = processedFiles.map((p) => ({
    blob: p.blob,
    name: getOutputName(p.name),
  }));

  return (
    <div className={embedded ? "tool-embedded-wrapper" : "tool-workspace"}>
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Converted to JPG"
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
            hidden
            onChange={handleFileInputChange}
            accept=".png,.webp,.gif,.jpeg,.jpg,.avif,.bmp"
          />
          <div className="dropzone-icon-box">
            <UploadCloud width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Drop images to convert to JPG</h3>
          <p className="dropzone-hint">
            Supports PNG, WebP, AVIF, BMP, GIF, and JPEG
          </p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <h3>{isProcessing ? "Converting Images…" : `Images (${files.length})`}</h3>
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
                  hidden
                  onChange={handleFileInputChange}
                  accept=".png,.webp,.gif,.jpeg,.jpg,.avif,.bmp"
                />
              </div>

              <div className="preview-grid">
                {files.map((item, index) => {
                  const processed = processedFiles[index];
                  return (
                    <div key={item.id} className="preview-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.previewUrl} alt={item.file.name} className="preview-thumb" />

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
                            name: getOutputName(processed.name),
                          }}
                          sourceTool="convertjpg"
                          sourceToolLabel="Convert to JPG"
                          onDownload={() => handleDownloadSingle(processed)}
                          primaryAction={{
                            key: "compress",
                            label: "Compress",
                            icon: "compress",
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
                <Progress value={progress} label="Conversion progress" showValue />
              </div>
            )}

            {processedFiles.length > 0 && (
              <>
                {/* Download Section */}
                <div className="sidebar-card">
                  <h3 className="sidebar-card-title">Download Converted JPG</h3>
                  <div className="sidebar-actions-group">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={manualDownload}
                      type="button"
                      className="w-full"
                    >
                      {autoDownloadActive && !autoDownloadCancelled
                        ? `Download All (${autoDownloadSeconds}s)`
                        : `Download All JPG (${processedFiles.length})`}
                    </Button>

                    {autoDownloadActive && !autoDownloadCancelled && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          clearTimer();
                          setAutoDownloadCancelled(true);
                          setAutoDownloadActive(false);
                        }}
                        type="button"
                      >
                        Cancel Auto-Download
                      </Button>
                    )}
                  </div>
                </div>

                {/* Next Actions Connected Workflow Panel */}
                <NextActionsPanel
                  files={convertedHandoffFiles}
                  sourceTool="convertjpg"
                  sourceToolLabel="Convert to JPG"
                  primaryActionKey="compress"
                  secondaryActionKeys={["resize", "crop", "webp", "pdf", "removebg", "enhance"]}
                  originalBytes={totalOriginalBytes}
                  processedBytes={totalProcessedBytes}
                  inlineCompress={{
                    isAvailable: true,
                    isActive: showQuickCompress,
                    onToggle: () => {
                      clearTimer();
                      setAutoDownloadCancelled(true);
                      setAutoDownloadActive(false);
                      setShowQuickCompress(!showQuickCompress);
                    },
                    quality: quickQuality,
                    onQualityChange: (val) => {
                      clearTimer();
                      setQuickQuality(val);
                    },
                  }}
                />

                {/* Inline Quick Compress Controls (Toggled) */}
                {showQuickCompress && (
                  <div className="sidebar-card">
                    <div className="flex-row-between">
                      <h3 className="sidebar-card-title">Quick In-Place Compression</h3>
                      <span className="text-sm font-bold text-brand">{quickQuality}%</span>
                    </div>
                    <p className="text-sm text-secondary">
                      Tune JPEG compression target directly in this view without switching tools.
                    </p>
                    <div className="slider-wrapper">
                      <Slider
                        label="JPEG Quality Target"
                        value={quickQuality}
                        onValueChange={(val) => {
                          clearTimer();
                          setQuickQuality(typeof val === "number" ? val : val[0]);
                        }}
                        min={15}
                        max={95}
                        step={1}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
