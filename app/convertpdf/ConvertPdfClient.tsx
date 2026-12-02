"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import { Trash2, UploadCloud, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Checkbox } from "@/components/arc/checkbox/checkbox";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";

interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
}

interface ProcessedFile {
  blob: Blob;
  name: string;
}

const SUPPORTED_TYPES = ["image/png", "image/webp", "image/gif", "image/jpeg", "image/avif", "image/bmp", "image/svg+xml"];

function isSupportedImage(file: File): boolean {
  if (SUPPORTED_TYPES.includes(file.type)) return true;
  const lower = file.name.toLowerCase();
  return [".png", ".webp", ".gif", ".jpg", ".jpeg", ".avif", ".bmp", ".svg"].some((ext) => lower.endsWith(ext));
}


function getOutputName(name: string): string {
  return name.replace(/\.[^/.]+$/, "") + "_converted.pdf";
}

interface ProcessedImageData {
  dataUrl: string;
  width: number;
  height: number;
}

function processImageToDataUrl(file: File): Promise<ProcessedImageData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const width = img.naturalWidth || img.width || 800;
        const height = img.naturalHeight || img.height || 600;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context is unavailable"));
          return;
        }
        // Fill white background for transparent PNG/WebP/GIF
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
        resolve({ dataUrl, width, height });
      };
      img.onerror = () => reject(new Error(`Failed to decode image ${file.name}`));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error(`Failed to read file ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function addImageToPdfPage(pdf: jsPDF, imageData: ProcessedImageData) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const maxWidth = pageWidth - margin * 2;
  const maxHeight = pageHeight - margin * 2;

  const ratio = imageData.width / imageData.height;

  let renderWidth = maxWidth;
  let renderHeight = renderWidth / ratio;

  if (renderHeight > maxHeight) {
    renderHeight = maxHeight;
    renderWidth = renderHeight * ratio;
  }

  const x = (pageWidth - renderWidth) / 2;
  const y = (pageHeight - renderHeight) / 2;

  pdf.addImage(imageData.dataUrl, "JPEG", x, y, renderWidth, renderHeight, undefined, "FAST");
}

interface ConvertPdfClientProps {
  embedded?: boolean;
}

export default function ConvertPdfClient({ embedded = false }: ConvertPdfClientProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isProcessed, setIsProcessed] = useState<boolean>(false);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const [combinePdf, setCombinePdf] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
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

  useEffect(() => {
    consumeWorkflowImages("pdf").then((res) => {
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
    setErrorMessage(null);
  }, []);

  const resetState = useCallback(() => {
    filesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setFiles([]);
    setProcessedFiles([]);
    setProgress(0);
    setIsProcessed(false);
    setHasDownloaded(false);
    setErrorMessage(null);
  }, []);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);


  const processImages = useCallback(async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setErrorMessage(null);
    setProgress(5);

    const total = files.length;

    try {
      if (combinePdf) {
        const pdf = new jsPDF("p", "mm", "a4");

        for (let i = 0; i < total; i++) {
          const imgData = await processImageToDataUrl(files[i].file);
          if (i > 0) {
            pdf.addPage("a4", "portrait");
          }
          addImageToPdfPage(pdf, imgData);
          setProgress(Math.floor(((i + 1) / total) * 100));
        }

        const combinedBlob = pdf.output("blob");
        setProcessedFiles([{ blob: combinedBlob, name: "combined-images.pdf" }]);
      } else {
        const results: ProcessedFile[] = [];

        for (let i = 0; i < total; i++) {
          const pdf = new jsPDF("p", "mm", "a4");
          const imgData = await processImageToDataUrl(files[i].file);
          addImageToPdfPage(pdf, imgData);
          const singleBlob = pdf.output("blob");
          results.push({ blob: singleBlob, name: getOutputName(files[i].file.name) });
          setProgress(Math.floor(((i + 1) / total) * 100));
        }

        setProcessedFiles(results);
      }
      setIsProcessed(true);
    } catch (err: unknown) {
      console.error("PDF generation failed:", err);
      setErrorMessage(err instanceof Error ? err.message : "PDF generation failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }, [files, combinePdf]);

  const downloadProcessedFiles = useCallback(async () => {
    if (processedFiles.length === 0) return;

    if (processedFiles.length === 1) {
      saveAs(processedFiles[0].blob, processedFiles[0].name);
    } else {
      const zip = new JSZip();
      for (const item of processedFiles) {
        zip.file(item.name, item.blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "snapimg-processed-pdfs.zip");
    }

    setHasDownloaded(true);
  }, [processedFiles]);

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
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for PDF assembly"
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
          <h3 className="dropzone-heading">Drop images to convert to PDF</h3>
          <p className="dropzone-hint">
            Supports PNG, JPG, WebP, and GIF
          </p>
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
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            {errorMessage && (
              <div className="notice-box notice-danger">
                <AlertCircle size={20} className="notice-icon" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            {isProcessing && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Progress</h3>
                <Progress value={progress} label="PDF compilation progress" showValue />
              </div>
            )}

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Document Options</h3>
              <Checkbox
                label="Merge into single PDF"
                description="Combine all uploaded images into a multi-page A4 document."
                checked={combinePdf}
                onCheckedChange={(checked) => setCombinePdf(checked === true)}
              />
            </div>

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
                    Convert to PDF
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={downloadProcessedFiles}
                      type="button"
                    >
                      {hasDownloaded ? (
                        <>
                          <CheckCircle2 size={16} />
                          <span>Download PDF Again</span>
                        </>
                      ) : (
                        "Download PDF"
                      )}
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
