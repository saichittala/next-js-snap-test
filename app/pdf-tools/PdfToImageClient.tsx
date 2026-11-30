"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, Download, AlertCircle, RefreshCw, Layers, FileArchive } from "lucide-react";
import JSZip from "jszip";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";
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
  const [scale, setScale] = useState<number>(2); // 2x default for sharp quality
  const quality = 0.92;
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>("");
  const [pagePreviews, setPagePreviews] = useState<PagePreview[]>([]);
  const [renderedBlobs, setRenderedBlobs] = useState<Array<{ blob: Blob; name: string }>>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (f: File) => {
    setErrorMsg(null);
    setPagePreviews([]);
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Please upload a valid PDF document.");
      return;
    }

    setFile(f);
    setIsRendering(true);
    setProgressText("Initializing PDF parser...");

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      const buffer = await f.arrayBuffer();
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
      });

      const pdf = await loadingTask.promise;
      setPageCount(pdf.numPages);

      // Render previews for each page
      const previews: PagePreview[] = [];
      const blobs: Array<{ blob: Blob; name: string }> = [];
      const mime = format === "jpg" ? "image/jpeg" : "image/png";
      const baseName = f.name.replace(/\.pdf$/i, "");

      for (let i = 1; i <= pdf.numPages; i++) {
        setProgressText(`Rendering page ${i} of ${pdf.numPages}...`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          if (format === "jpg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          // @ts-expect-error pdfjs canvas typing
          await page.render({ canvasContext: ctx, viewport }).promise;
          const dataUrl = canvas.toDataURL(mime, format === "jpg" ? quality : undefined);
          previews.push({ pageNumber: i, dataUrl });

          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, mime, format === "jpg" ? quality : undefined)
          );
          if (blob) {
            blobs.push({
              blob,
              name: `${baseName}_page_${i}.${format}`,
            });
          }
        }
      }

      setPagePreviews(previews);
      setRenderedBlobs(blobs);
      setProgressText("");
    } catch (err) {
      console.error(err);
      setErrorMsg("Unable to process PDF. It may be encrypted or contain unsupported vector elements.");
    } finally {
      setIsRendering(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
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
    const link = document.createElement("a");
    link.href = preview.dataUrl;
    link.download = `${baseName}_page_${preview.pageNumber}.${format}`;
    link.click();
  };

  const downloadAllAsZip = async () => {
    if (pagePreviews.length === 0 || !file) return;
    setIsRendering(true);
    setProgressText("Compressing images into ZIP...");

    try {
      const zip = new JSZip();
      const baseName = file.name.replace(/\.pdf$/i, "");

      pagePreviews.forEach((item) => {
        const base64Data = item.dataUrl.split(",")[1];
        zip.file(`${baseName}_page_${item.pageNumber}.${format}`, base64Data, { base64: true });
      });

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${baseName}_${format.toUpperCase()}_pages.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to generate ZIP archive.");
    } finally {
      setIsRendering(false);
      setProgressText("");
    }
  };

  const handleReset = () => {
    setFile(null);
    setPageCount(0);
    setPagePreviews([]);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="tool-client-card">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        hidden
      />

      {errorMsg && (
        <div className="notice-box notice-danger">
          <AlertCircle size={18} />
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
        >
          <div className="upload-icon-bubble">
            <Upload size={32} />
          </div>
          <h2 className="upload-title">Drop your PDF here to convert to {format.toUpperCase()}</h2>
          <p className="upload-subtitle">
            Extract every page into crystal-clear {format.toUpperCase()} images. 100% private in-browser rendering.
          </p>
          <Button variant="primary" size="md">
            Select PDF File
          </Button>
        </div>
      ) : (
        <div>
          {/* Top Control Bar */}
          <div className="pdf-control-bar">
            <div>
              <div className="font-bold text-foreground">{file.name}</div>
              <div className="text-secondary text-sm flex-align-gap-sm">
                <Badge tone="info" size="sm" pill>{pageCount} Pages</Badge>
                <span>Rendered at {scale}x Resolution</span>
              </div>
            </div>

            <div className="flex-align-gap-sm flex-wrap-gap">
              <div className="flex-align-center" style={{ gap: "8px" }}>
                <span className="text-secondary text-sm font-semibold">Format:</span>
                <DropdownMenu
                  label={format === "jpg" ? "JPG (Compact)" : "PNG (Lossless)"}
                  align="start"
                  items={[
                    {
                      label: "JPG (Compact)",
                      selected: format === "jpg",
                      onSelect: () => {
                        setFormat("jpg");
                        if (file) handleFile(file);
                      },
                    },
                    {
                      label: "PNG (Lossless)",
                      selected: format === "png",
                      onSelect: () => {
                        setFormat("png");
                        if (file) handleFile(file);
                      },
                    },
                  ]}
                />
              </div>

              <div className="flex-align-center" style={{ gap: "8px" }}>
                <span className="text-secondary text-sm font-semibold">Quality:</span>
                <DropdownMenu
                  label={
                    scale === 1
                      ? "1x (72 DPI)"
                      : scale === 2
                      ? "2x (150 DPI)"
                      : "3x (300 DPI)"
                  }
                  align="start"
                  items={[
                    {
                      label: "1x (Standard 72 DPI)",
                      selected: scale === 1,
                      onSelect: () => {
                        setScale(1);
                        if (file) handleFile(file);
                      },
                    },
                    {
                      label: "2x (Retina 150 DPI)",
                      selected: scale === 2,
                      onSelect: () => {
                        setScale(2);
                        if (file) handleFile(file);
                      },
                    },
                    {
                      label: "3x (Ultra HD 300 DPI)",
                      selected: scale === 3,
                      onSelect: () => {
                        setScale(3);
                        if (file) handleFile(file);
                      },
                    },
                  ]}
                />
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
              >
                <RefreshCw size={15} /> New PDF
              </Button>
            </div>
          </div>

          {isRendering ? (
            <div className="pdf-render-status-card">
              <div className="ai-icon-anim-box anim-icon-center">
                <Layers size={24} className="text-brand" />
              </div>
              <h3 className="font-bold text-foreground">{progressText}</h3>
              <p className="text-secondary text-sm">
                Processing directly in browser RAM with HTML5 Canvas.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex-row-between">
                <div className="flex-align-gap-sm">
                  <span className="font-semibold text-foreground text-sm">
                    Converted Pages
                  </span>
                  <Badge tone="neutral" size="sm" pill>
                    {pagePreviews.length} pages
                  </Badge>
                </div>
                {pagePreviews.length > 1 && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-align-center"
                    onClick={downloadAllAsZip}
                  >
                    <Download size={16} /> Download All Pages as ZIP
                  </Button>
                )}
              </div>

              {/* Grid of Pages */}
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
                      <Badge tone="info" size="sm" pill>
                        {format.toUpperCase()}
                      </Badge>
                      <div className="flex-align-gap-xs">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => downloadSinglePage(preview)}
                        >
                          <Download size={14} /> Download
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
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
                        >
                          <FileArchive size={14} /> Compress
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {renderedBlobs.length > 0 && (
                <div style={{ marginTop: 24 }}>
                  <NextActionsPanel
                    files={renderedBlobs}
                    sourceTool="pdftoimg"
                    sourceToolLabel="PDF to Image Converter"
                    primaryActionKey="compress"
                    secondaryActionKeys={["webp", "resize", "removebg", "pdf"]}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
