"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Trash2, UploadCloud, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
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

const SUPPORTED_TYPES = ["image/png", "image/webp", "image/gif", "image/jpeg", "image/avif", "image/bmp", "image/svg+xml"];

function isSupportedImage(file: File): boolean {
  if (SUPPORTED_TYPES.includes(file.type)) return true;
  const lower = file.name.toLowerCase();
  return [".png", ".webp", ".gif", ".jpg", ".jpeg", ".avif", ".bmp", ".svg"].some((ext) => lower.endsWith(ext));
}

function getOutputName(name: string): string {
  return name.replace(/\.[^/.]+$/, "") + "_converted.png";
}

interface ConvertPngClientProps {
  embedded?: boolean;
}

export default function ConvertPngClient({ embedded = false }: ConvertPngClientProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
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

  const addFiles = useCallback((newFiles: File[]) => {
    const valid = newFiles.filter(isSupportedImage);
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
    consumeWorkflowImages("png").then((res) => {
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

  const convertImage = (file: File): Promise<Blob> => {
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

        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to create PNG blob"));
            }
          },
          "image/png"
        );
      };

      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };

      img.src = url;
    });
  };

  const processImages = useCallback(async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setProgress(0);

    const results: ProcessedFile[] = [];
    const total = files.length;

    for (let i = 0; i < total; i++) {
      const current = files[i].file;
      try {
        if (current.type === "image/png") {
          results.push({
            blob: current,
            name: current.name,
            originalSize: current.size,
            processedSize: current.size,
          });
        } else {
          const blob = await convertImage(current);
          results.push({
            blob,
            name: current.name,
            originalSize: current.size,
            processedSize: blob.size,
          });
        }
      } catch (err) {
        console.error("Error processing file", current.name, err);
      }
      setProgress(Math.floor(((i + 1) / total) * 100));
    }

    setProcessedFiles(results);
    setIsProcessing(false);
    setIsProcessed(results.length > 0);
  }, [files]);

  // Auto-process files immediately upon upload
  useEffect(() => {
    if (files.length > 0 && !isProcessed && !isProcessing) {
      processImages();
    }
  }, [files, isProcessed, isProcessing, processImages]);

  const downloadProcessedFiles = useCallback(async () => {
    if (processedFiles.length === 0) return;

    if (processedFiles.length === 1) {
      saveAs(processedFiles[0].blob, getOutputName(processedFiles[0].name));
    } else {
      const zip = new JSZip();
      for (const item of processedFiles) {
        zip.file(getOutputName(item.name), item.blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "snapimg-converted-images.zip");
    }

    setHasDownloaded(true);
    // Note: Intentionally do NOT call resetState() so user can smoothly take next actions!
  }, [processedFiles]);

  const handleDownloadSingle = (file: ProcessedFile) => {
    saveAs(file.blob, getOutputName(file.name));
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
          currentToolActionLabel="Converted to PNG"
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
            accept=".png,.webp,.gif,.jpeg,.jpg,.avif,.bmp"
            hidden
          />
          <div className="dropzone-icon-box">
            <UploadCloud width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Drop images to convert to PNG</h3>
          <p className="dropzone-hint">
            Supports JPG, WebP, AVIF, BMP, GIF, and PNG
          </p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <h3>{isProcessing ? "Converting to PNG…" : `Images (${files.length})`}</h3>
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
                  accept=".png,.webp,.gif,.jpeg,.jpg,.avif,.bmp"
                  hidden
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
                          sourceTool="convertpng"
                          sourceToolLabel="Convert to PNG"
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

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Download Converted PNG</h3>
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
                    Convert to PNG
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
                        `Download All PNG (${processedFiles.length})`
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

            {isProcessed && processedFiles.length > 0 && (
              <NextActionsPanel
                files={convertedHandoffFiles}
                sourceTool="convertpng"
                sourceToolLabel="Convert to PNG"
                primaryActionKey="compress"
                secondaryActionKeys={["removebg", "resize", "crop", "webp", "pdf", "enhance"]}
                originalBytes={totalOriginalBytes}
                processedBytes={totalProcessedBytes}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
