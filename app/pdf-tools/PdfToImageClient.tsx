"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from "react";
import {
  UploadCloud,
  Download,
  AlertCircle,
  Trash2,
  FileArchive,
  CheckCircle2,
} from "lucide-react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { Progress } from "@/components/arc/progress/progress";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { executeWorkflowHandoff } from "@/lib/imageWorkflowBridge";

interface PdfToImageClientProps {
  defaultFormat: "jpg" | "png";
}

interface PagePreview {
  pageNumber: number;
  dataUrl: string;
}

export default function PdfToImageClient({ defaultFormat }: PdfToImageClientProps) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [format, setFormat] = useState<"jpg" | "png">(defaultFormat);
  const [scale, setScale] = useState<number>(2);
  const quality = 0.92;
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [progressText, setProgressText] = useState<string>("");
  const [pagePreviews, setPagePreviews] = useState<PagePreview[]>([]);
  const [renderedBlobs, setRenderedBlobs] = useState<Array<{ blob: Blob; name: string }>>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const renderJobIdRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      renderJobIdRef.current += 1;
    };
  }, []);

  const renderPdf = async (
    targetFile: File,
    targetFormat: "jpg" | "png",
    targetScale: number
  ) => {
    const jobId = ++renderJobIdRef.current;
    setErrorMsg(null);
    setPagePreviews([]);
    setRenderedBlobs([]);
    setIsRendering(true);
    setRenderProgress(5);
    setProgressText("Initializing PDF parser...");

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      const buffer = await targetFile.arrayBuffer();
      if (jobId !== renderJobIdRef.current) return;

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
      });

      const pdf = await loadingTask.promise;
      if (jobId !== renderJobIdRef.current) return;

      setPageCount(pdf.numPages);
      const previews: PagePreview[] = [];
      const blobs: Array<{ blob: Blob; name: string }> = [];
      const mime = targetFormat === "jpg" ? "image/jpeg" : "image/png";
      const baseName = targetFile.name.replace(/\.pdf$/i, "");

      for (let i = 1; i <= pdf.numPages; i++) {
        if (jobId !== renderJobIdRef.current) return;
        setProgressText(`Rendering page ${i} of ${pdf.numPages}...`);

        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: targetScale });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          if (targetFormat === "jpg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          // @ts-expect-error pdfjs canvas typing
          await page.render({ canvasContext: ctx, viewport }).promise;
          if (jobId !== renderJobIdRef.current) return;

          const dataUrl = canvas.toDataURL(mime, targetFormat === "jpg" ? quality : undefined);
          previews.push({ pageNumber: i, dataUrl });

          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, mime, targetFormat === "jpg" ? quality : undefined)
          );
          if (blob) {
            blobs.push({
              blob,
              name: `${baseName}_page_${i}.${targetFormat}`,
            });
          }
        }

        setRenderProgress(Math.round((i / pdf.numPages) * 100));
      }

      if (jobId !== renderJobIdRef.current) return;
      setPagePreviews(previews);
      setRenderedBlobs(blobs);
      setProgressText("");
    } catch (err) {
      if (jobId !== renderJobIdRef.current) return;
      console.error(err);
      setErrorMsg(
        "Unable to process PDF. It may be encrypted or contain unsupported vector elements."
      );
    } finally {
      if (jobId === renderJobIdRef.current) {
        setIsRendering(false);
      }
    }
  };

  const handleFile = async (f: File) => {
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Please upload a valid PDF document.");
      return;
    }
    setFile(f);
    await renderPdf(f, format, scale);
  };

  const handleFormatChange = (nextFormat: "jpg" | "png") => {
    setFormat(nextFormat);
    if (file) {
      renderPdf(file, nextFormat, scale);
    }
  };

  const handleScaleChange = (nextScale: number) => {
    setScale(nextScale);
    if (file) {
      renderPdf(file, format, nextScale);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const downloadSinglePage = (preview: PagePreview) => {
    const baseName = file ? file.name.replace(/\.pdf$/i, "") : "document";
    const blob = renderedBlobs[preview.pageNumber - 1]?.blob;
    if (blob) {
      saveAs(blob, `${baseName}_page_${preview.pageNumber}.${format}`);
      return;
    }
    const link = document.createElement("a");
    link.href = preview.dataUrl;
    link.download = `${baseName}_page_${preview.pageNumber}.${format}`;
    link.click();
  };

  const downloadAllAsZip = async () => {
    if (pagePreviews.length === 0 || !file) return;
    if (pagePreviews.length === 1) {
      downloadSinglePage(pagePreviews[0]);
      return;
    }

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const baseName = file.name.replace(/\.pdf$/i, "");

      pagePreviews.forEach((item) => {
        const base64Data = item.dataUrl.split(",")[1];
        zip.file(`${baseName}_page_${item.pageNumber}.${format}`, base64Data, {
          base64: true,
        });
      });

      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `${baseName}_${format.toUpperCase()}_pages.zip`);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate ZIP archive.");
    } finally {
      setIsZipping(false);
    }
  };

  const handleReset = () => {
    renderJobIdRef.current += 1;
    setFile(null);
    setPageCount(0);
    setPagePreviews([]);
    setRenderedBlobs([]);
    setRenderProgress(0);
    setProgressText("");
    setIsRendering(false);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="tool-workspace">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        hidden
      />

      {errorMsg && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!file ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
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
          <div className="dropzone-icon-box">
            <UploadCloud width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">
            Drop a PDF to convert to {format.toUpperCase()}
          </h3>
          <p className="dropzone-hint">
            Supports PDF documents up to 150MB • Export at 72, 150, or 300 DPI
          </p>
          <Button variant="primary" size="md" type="button">
            Select PDF File
          </Button>
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Left Panel: Extracted Pages */}
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <h3>
                    {isRendering
                      ? "Rendering Pages…"
                      : `Extracted Pages (${pagePreviews.length})`}
                  </h3>
                  <Badge tone="info" size="sm" pill>
                    {pageCount > 0 ? `${pageCount} pages` : "Loading"}
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={handleReset}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              {isRendering ? (
                <div className="tool-preview-stage">
                  <div className="flex-col-gap">
                    <p className="font-semibold text-foreground">{progressText}</p>
                    <p className="text-secondary text-sm">
                      Preparing page previews…
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pdf-page-grid">
                  {pagePreviews.map((preview) => (
                    <div key={preview.pageNumber} className="pdf-page-card">
                      <div className="pdf-page-preview">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preview.dataUrl}
                          alt={`Page ${preview.pageNumber}`}
                        />
                        <span className="pdf-page-badge">
                          Page {preview.pageNumber}
                        </span>
                      </div>

                      <div className="pdf-page-meta">
                        <Button
                          variant="secondary"
                          size="sm"
                          type="button"
                          onClick={() => downloadSinglePage(preview)}
                        >
                          <Download size={14} /> Save {format.toUpperCase()}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          type="button"
                          onClick={async () => {
                            const targetBlob = renderedBlobs[preview.pageNumber - 1];
                            if (targetBlob) {
                              await executeWorkflowHandoff({
                                files: [targetBlob],
                                sourceTool: "pdftoimg",
                                sourceToolLabel: "PDF to Image",
                                targetTool: "compress",
                              });
                            }
                          }}
                          title="Compress this extracted page"
                          aria-label={`Compress page ${preview.pageNumber}`}
                        >
                          <FileArchive size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Settings & Actions */}
          <div className="tool-sidebar-panel">
            {isRendering && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Rendering Progress</h3>
                <Progress
                  value={renderProgress}
                  label={progressText || "Rendering PDF..."}
                  showValue
                />
              </div>
            )}

            <div className="sidebar-card">
              <div className="flex-row-between">
                <h3 className="sidebar-card-title">Export Settings</h3>
                <Badge tone="neutral" size="sm" pill>
                  {scale}× ({scale === 1 ? "72" : scale === 2 ? "150" : "300"} DPI)
                </Badge>
              </div>

              <div className="flex-col-gap">
                <label className="form-label">Output Image Format</label>
                <SegmentedControl
                  value={format}
                  onValueChange={(val) => handleFormatChange(val as "jpg" | "png")}
                  fullWidth
                  options={[
                    { value: "jpg", label: "JPG (Compact)" },
                    { value: "png", label: "PNG (Lossless)" },
                  ]}
                />
              </div>

              <div className="flex-col-gap">
                <label className="form-label">Resolution Density</label>
                <SegmentedControl
                  value={String(scale)}
                  onValueChange={(val) => handleScaleChange(Number(val))}
                  fullWidth
                  options={[
                    { value: "1", label: "72 DPI" },
                    { value: "2", label: "150 DPI" },
                    { value: "3", label: "300 DPI" },
                  ]}
                />
              </div>

              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">Source File</span>
                  <span className="metadata-value truncate-text">{file.name}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Total Pages</span>
                  <span className="metadata-value">{pageCount}</span>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Download</h3>
              <div className="sidebar-actions-group">
                <Button
                  variant="primary"
                  size="lg"
                  type="button"
                  loading={isZipping}
                  disabled={isRendering || pagePreviews.length === 0 || isZipping}
                  onClick={downloadAllAsZip}
                >
                  {pagePreviews.length > 1 ? (
                    <>
                      <Download size={16} />
                      Download All as ZIP ({pagePreviews.length})
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      Download {format.toUpperCase()} Page
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Open Another PDF
                </Button>
              </div>
            </div>

            {renderedBlobs.length > 0 && !isRendering && (
              <NextActionsPanel
                files={renderedBlobs}
                sourceTool="pdftoimg"
                sourceToolLabel="PDF to Image Converter"
                primaryActionKey="compress"
                secondaryActionKeys={["webp", "resize", "removebg", "pdf"]}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
