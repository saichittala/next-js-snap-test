"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Tooltip } from "@/components/arc/tooltip/tooltip";

interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
}

interface ProcessedFile {
  blob: Blob;
  name: string;
}

const SUPPORTED_TYPES = ["image/png", "image/webp", "image/gif", "image/jpeg"];


function getOutputName(name: string): string {
  return name.replace(/\.[^/.]+$/, "") + "_converted.webp";
}

interface ConvertWebpClientProps {
  embedded?: boolean;
}

export default function ConvertWebpClient({ embedded = false }: ConvertWebpClientProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isProcessed, setIsProcessed] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filesRef = useRef<UploadedFile[]>([]);
  filesRef.current = files;

  const addFiles = useCallback((newFiles: File[]) => {
    const valid = newFiles.filter((f) => SUPPORTED_TYPES.includes(f.type));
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


  const convertImage = (file: File): Promise<Blob> => {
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

        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to convert image to WebP"));
            }
          },
          "image/webp",
          0.85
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
        if (current.type === "image/webp") {
          results.push({ blob: current, name: current.name });
        } else {
          const blob = await convertImage(current);
          results.push({ blob, name: current.name });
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

  // Auto-process files immediately upon upload to eliminate manual steps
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
          <h1 className="tool-header-title">Convert to WebP</h1>
          <p className="tool-header-desc">
            Convert PNG, JPG, or GIF images to next-gen WebP format for fast web delivery.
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
                <Progress value={progress} label="Conversion progress" showValue />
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
                    Convert to WebP
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={downloadProcessedFiles}
                      type="button"
                    >
                      Download WebP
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
          </div>
        </div>
      )}
    </div>
  );
}
