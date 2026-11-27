"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import { Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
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
}

const SUPPORTED_TYPES = ["image/png", "image/webp", "image/gif", "image/jpeg"];


function getOutputName(name: string): string {
  return name.replace(/\.[^/.]+$/, "") + "_converted.pdf";
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function addImageToPdfPage(pdf: jsPDF, img: HTMLImageElement, fileType: string) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const maxWidth = pageWidth - margin * 2;
  const maxHeight = pageHeight - margin * 2;

  const imgWidth = img.width;
  const imgHeight = img.height;
  const ratio = imgWidth / imgHeight;

  let renderWidth = maxWidth;
  let renderHeight = renderWidth / ratio;

  if (renderHeight > maxHeight) {
    renderHeight = maxHeight;
    renderWidth = renderHeight * ratio;
  }

  const x = (pageWidth - renderWidth) / 2;
  const y = (pageHeight - renderHeight) / 2;
  const format = fileType === "image/png" ? "PNG" : "JPEG";

  pdf.addImage(img, format, x, y, renderWidth, renderHeight);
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
  const [combinePdf, setCombinePdf] = useState<boolean>(true);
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


  const processImages = useCallback(async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setProgress(0);

    const total = files.length;

    try {
      if (combinePdf) {
        const pdf = new jsPDF("p", "mm", "a4");

        for (let i = 0; i < total; i++) {
          const loadedImg = await loadImage(files[i].file);
          if (i > 0) {
            pdf.addPage();
          }
          addImageToPdfPage(pdf, loadedImg, files[i].file.type);
          setProgress(Math.floor(((i + 1) / total) * 100));
        }

        const combinedBlob = pdf.output("blob");
        setProcessedFiles([{ blob: combinedBlob, name: "combined-images.pdf" }]);
      } else {
        const results: ProcessedFile[] = [];

        for (let i = 0; i < total; i++) {
          const pdf = new jsPDF("p", "mm", "a4");
          const loadedImg = await loadImage(files[i].file);
          addImageToPdfPage(pdf, loadedImg, files[i].file.type);
          const singleBlob = pdf.output("blob");
          results.push({ blob: singleBlob, name: getOutputName(files[i].file.name) });
          setProgress(Math.floor(((i + 1) / total) * 100));
        }

        setProcessedFiles(results);
      }
      setIsProcessed(true);
    } catch (err) {
      console.error("PDF generation failed:", err);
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
          <h1 className="tool-header-title">Convert to PDF</h1>
          <p className="tool-header-desc">
            Combine images into an A4 PDF document or convert each image into individual PDF pages.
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
                      Download PDF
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
