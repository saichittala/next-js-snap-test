"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, Download, AlertCircle, RefreshCw, Layers } from "lucide-react";
import JSZip from "jszip";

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
      const mime = format === "jpg" ? "image/jpeg" : "image/png";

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
        }
      }

      setPagePreviews(previews);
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
        style={{ display: "none" }}
      />

      {errorMsg && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", padding: "0.85rem", borderRadius: "8px", color: "#dc2626", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {!file ? (
        <div
          className={`upload-zone ${isDragging ? "dragging" : ""}`}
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
          <button type="button" className="btn-primary" style={{ marginTop: "1rem" }}>
            Select PDF File
          </button>
        </div>
      ) : (
        <div>
          {/* Top Control Bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem", background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: "1rem", color: "#1e293b" }}>{file.name}</div>
              <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                {pageCount} Pages • Rendered at {scale}x Resolution
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>Format:</span>
                <select
                  value={format}
                  onChange={(e) => {
                    const nextFmt = e.target.value as "jpg" | "png";
                    setFormat(nextFmt);
                    if (file) handleFile(file);
                  }}
                  style={{ padding: "0.35rem 0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <option value="jpg">JPG (Compact)</option>
                  <option value="png">PNG (Lossless)</option>
                </select>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>Quality:</span>
                <select
                  value={scale}
                  onChange={(e) => {
                    const nextScale = Number(e.target.value);
                    setScale(nextScale);
                    if (file) handleFile(file);
                  }}
                  style={{ padding: "0.35rem 0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontWeight: 600 }}
                >
                  <option value={1}>1x (Standard 72 DPI)</option>
                  <option value={2}>2x (Retina 150 DPI)</option>
                  <option value={3}>3x (Ultra HD 300 DPI)</option>
                </select>
              </div>

              <button
                type="button"
                className="btn-ghost-sm"
                onClick={handleReset}
              >
                <RefreshCw size={15} /> New PDF
              </button>
            </div>
          </div>

          {isRendering ? (
            <div style={{ textAlign: "center", padding: "3rem", background: "#f8fafc", borderRadius: "10px" }}>
              <div className="ai-icon-anim-box" style={{ margin: "0 auto 1rem" }}>
                <Layers size={24} color="#3b82f6" />
              </div>
              <h3 style={{ margin: 0, fontWeight: 700, color: "#1e293b" }}>{progressText}</h3>
              <p style={{ margin: "0.5rem 0 0", color: "#64748b", fontSize: "0.875rem" }}>
                Processing directly in browser RAM with HTML5 Canvas.
              </p>
            </div>
          ) : (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <span style={{ fontWeight: 600, color: "#334155", fontSize: "0.95rem" }}>
                  Converted Pages ({pagePreviews.length})
                </span>
                {pagePreviews.length > 1 && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={downloadAllAsZip}
                    style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
                  >
                    <Download size={16} /> Download All Pages as ZIP
                  </button>
                )}
              </div>

              {/* Grid of Pages */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "1.25rem",
                }}
              >
                {pagePreviews.map((preview) => (
                  <div
                    key={preview.pageNumber}
                    style={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      overflow: "hidden",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div style={{ position: "relative", background: "#f1f5f9", height: "260px", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                      <img
                        src={preview.dataUrl}
                        alt={`Page ${preview.pageNumber}`}
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                      />
                      <span
                        style={{
                          position: "absolute",
                          bottom: "8px",
                          left: "8px",
                          background: "rgba(15, 23, 42, 0.75)",
                          color: "#fff",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: "4px",
                        }}
                      >
                        Page {preview.pageNumber}
                      </span>
                    </div>

                    <div style={{ padding: "0.75rem", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                        {format.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => downloadSinglePage(preview)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          fontSize: "0.8rem",
                          fontWeight: 600,
                          color: "#2563eb",
                          background: "#eff6ff",
                          border: "none",
                          padding: "0.35rem 0.65rem",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        <Download size={14} /> Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
