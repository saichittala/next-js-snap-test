"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import UPNG from "upng-js";
import { Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Slider } from "@/components/arc/slider/slider";
import { Checkbox } from "@/components/arc/checkbox/checkbox";
import { Tooltip } from "@/components/arc/tooltip/tooltip";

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
  }, []);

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
  }, []);

  const resetState = useCallback(() => {
    filesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setFiles([]);
    setProcessedFiles([]);
    setProgress(0);
    setIsProcessed(false);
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

    resetState();
  }, [processedFiles, resetState]);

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

  return (
    <div className={embedded ? "tool-embedded-wrapper" : "tool-workspace"}>
      {!embedded && (
        <div className="tool-header-area">
          <h1 className="tool-header-title">Compress Images</h1>
          <p className="tool-header-desc">
            Reduce JPG, PNG, and WebP image file sizes with customizable quality control.
          </p>
        </div>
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
          <h3 className="dropzone-heading">Drag & drop images here</h3>
          <p className="dropzone-hint">or click to browse from your device</p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <h3>Uploaded Images ({files.length})</h3>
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
                {files.map((item, index) => (
                  <div key={item.id} className="preview-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="preview-thumb"
                    />
                    <Tooltip content="Remove file">
                      <button
                        type="button"
                        className="preview-delete-btn"
                        onClick={() => deleteFile(index)}
                        aria-label={`Remove ${item.file.name}`}
                      >
                        <Trash2 width={14} height={14} />
                      </button>
                    </Tooltip>
                  </div>
                ))}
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

            <div className="sidebar-card">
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
                    >
                      Download All
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={resetState}
                      type="button"
                    >
                      Reset
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Compression Settings</h3>
              <Checkbox
                label="Lossless Compression"
                description="Keep exact pixels with zero visible compression artifacts."
                checked={isLossless}
                onCheckedChange={(checked) => setIsLossless(checked === true)}
              />

              {!isLossless && (
                <div className="slider-wrapper">
                  <Slider
                    label="Quality Target"
                    value={quality}
                    onValueChange={(val) => setQuality(typeof val === "number" ? val : val[0])}
                    min={10}
                    max={100}
                    step={1}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
