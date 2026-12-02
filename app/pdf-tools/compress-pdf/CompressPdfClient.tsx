"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from "react";
import {
  UploadCloud,
  Download,
  AlertCircle,
  Trash2,
  Minimize2,
  TrendingDown,
  FileText,
} from "lucide-react";
import { PDFDocument } from "pdf-lib";
import jsPDF from "jspdf";
import { saveAs } from "file-saver";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { Progress } from "@/components/arc/progress/progress";
import { Slider } from "@/components/arc/slider/slider";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { calculateSavings, formatFileSize } from "@/lib/imageWorkflowBridge";

type CompressLevel = "lossless" | "balanced" | "strong";

export default function CompressPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [firstPagePreview, setFirstPagePreview] = useState<string | null>(null);
  const [level, setLevel] = useState<CompressLevel>("balanced");
  const [jpegQuality, setJpegQuality] = useState<number>(72);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [progressText, setProgressText] = useState<string>("");
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jobIdRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      jobIdRef.current += 1;
    };
  }, []);

  const inspectPdf = async (targetFile: File) => {
    const jobId = ++jobIdRef.current;
    setErrorMsg(null);
    setCompressedBlob(null);
    setFirstPagePreview(null);
    setPageCount(0);

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      const buffer = await targetFile.arrayBuffer();
      if (jobId !== jobIdRef.current) return;

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
      });

      const pdf = await loadingTask.promise;
      if (jobId !== jobIdRef.current) return;

      setPageCount(pdf.numPages);

      const page1 = await pdf.getPage(1);
      const viewport = page1.getViewport({ scale: 0.7 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // @ts-expect-error pdfjs canvas typing
        await page1.render({ canvasContext: ctx, viewport }).promise;
        if (jobId !== jobIdRef.current) return;
        setFirstPagePreview(canvas.toDataURL("image/jpeg", 0.8));
      }
    } catch (err) {
      if (jobId !== jobIdRef.current) return;
      console.error(err);
      setErrorMsg("Unable to read this PDF. Please verify it is not password-protected or corrupted.");
      setFile(null);
    }
  };

  const handleFile = async (selected: File) => {
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Please upload a valid PDF document (.pdf).");
      return;
    }
    setFile(selected);
    await inspectPdf(selected);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      void handleFile(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      void handleFile(e.dataTransfer.files[0]);
    }
  };

  const compressPdf = async () => {
    if (!file) return;
    const jobId = ++jobIdRef.current;
    setIsProcessing(true);
    setErrorMsg(null);
    setProgress(5);
    setProgressText("Preparing PDF optimization...");

    try {
      const buffer = await file.arrayBuffer();
      if (jobId !== jobIdRef.current) return;

      if (level === "lossless") {
        setProgress(35);
        setProgressText("Optimizing PDF object streams...");
        const sourceDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        const cleanDoc = await PDFDocument.create();
        const copiedPages = await cleanDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
        copiedPages.forEach((p) => cleanDoc.addPage(p));
        const bytes = await cleanDoc.save({ useObjectStreams: true });
        if (jobId !== jobIdRef.current) return;

        const outBlob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        setProgress(100);
        setCompressedBlob(outBlob);
        setProgressText("");
        return;
      }

      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
      });

      const pdf = await loadingTask.promise;
      if (jobId !== jobIdRef.current) return;

      const renderScale = level === "strong" ? 1.15 : 1.65;
      const qual = Math.max(0.25, Math.min(0.95, jpegQuality / 100));
      let outPdf: jsPDF | null = null;

      for (let i = 1; i <= pdf.numPages; i++) {
        if (jobId !== jobIdRef.current) return;
        setProgressText(`Compressing page ${i} of ${pdf.numPages}...`);

        const page = await pdf.getPage(i);
        const baseViewport = page.getViewport({ scale: 1 });
        const pageWidthMm = (baseViewport.width * 25.4) / 72;
        const pageHeightMm = (baseViewport.height * 25.4) / 72;
        const orientation = pageWidthMm > pageHeightMm ? "l" : "p";

        const viewport = page.getViewport({ scale: renderScale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable");

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // @ts-expect-error pdfjs canvas typing
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (jobId !== jobIdRef.current) return;

        const dataUrl = canvas.toDataURL("image/jpeg", qual);

        if (!outPdf) {
          outPdf = new jsPDF({
            orientation,
            unit: "mm",
            format: [pageWidthMm, pageHeightMm],
            compress: true,
          });
        } else {
          outPdf.addPage([pageWidthMm, pageHeightMm], orientation);
        }

        outPdf.addImage(
          dataUrl,
          "JPEG",
          0,
          0,
          pageWidthMm,
          pageHeightMm,
          undefined,
          "FAST"
        );

        setProgress(Math.round((i / pdf.numPages) * 100));
      }

      if (!outPdf || jobId !== jobIdRef.current) return;
      const outBlob = outPdf.output("blob");
      setCompressedBlob(outBlob);
      setProgressText("");
    } catch (err) {
      if (jobId !== jobIdRef.current) return;
      console.error("PDF compression error:", err);
      setErrorMsg("Failed to compress this PDF. Verify it is not encrypted or corrupted.");
    } finally {
      if (jobId === jobIdRef.current) {
        setIsProcessing(false);
      }
    }
  };

  const handleDownload = () => {
    if (!compressedBlob || !file) return;
    const baseName = file.name.replace(/\.pdf$/i, "");
    saveAs(compressedBlob, `${baseName}_compressed.pdf`);
  };

  const handleReset = () => {
    jobIdRef.current += 1;
    setFile(null);
    setPageCount(0);
    setFirstPagePreview(null);
    setCompressedBlob(null);
    setProgress(0);
    setProgressText("");
    setIsProcessing(false);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const savings =
    file && compressedBlob ? calculateSavings(file.size, compressedBlob.size) : null;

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
          <h3 className="dropzone-heading">Drop a PDF to compress</h3>
          <p className="dropzone-hint">
            Shrink multi-page PDF documents locally for email, portals, and web — 100% private
          </p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <h3>PDF Document</h3>
                  <Badge tone="neutral" size="sm" pill>
                    {formatFileSize(file.size)}
                  </Badge>
                  {pageCount > 0 && (
                    <Badge tone="info" size="sm" pill>
                      {pageCount} {pageCount === 1 ? "page" : "pages"}
                    </Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={handleReset}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="tool-preview-stage">
                {firstPagePreview ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={firstPagePreview}
                    alt="First page preview"
                    className="tool-preview-img"
                  />
                ) : (
                  <div className="flex-center-col preview-placeholder-box">
                    <FileText size={32} className="text-secondary" />
                    <span className="preview-placeholder-text">Loading PDF preview…</span>
                  </div>
                )}
              </div>

              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">File Name</span>
                  <span className="metadata-value truncate-text">{file.name}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Original Size</span>
                  <span className="metadata-value">{formatFileSize(file.size)}</span>
                </div>
                {compressedBlob && (
                  <div className="metadata-row">
                    <span className="metadata-label">Compressed Size</span>
                    <Badge tone={savings?.isSmaller ? "success" : "neutral"} size="sm" pill>
                      {formatFileSize(compressedBlob.size)}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            {isProcessing && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Compressing PDF</h3>
                <Progress
                  value={progress}
                  label={progressText || "Optimizing document..."}
                  showValue
                />
              </div>
            )}

            {compressedBlob && savings && (
              <div className="sidebar-card">
                <div className="flex-row-between">
                  <span className="text-sm font-bold text-secondary">Compression Result</span>
                  {savings.isSmaller ? (
                    <span className="text-sm font-bold text-success flex-align-center">
                      <TrendingDown size={14} /> -{savings.percent}%
                    </span>
                  ) : (
                    <Badge tone="warning" size="sm" pill>
                      Already optimized
                    </Badge>
                  )}
                </div>
                <div className="text-2xl font-bold text-foreground">
                  {savings.isSmaller
                    ? `${formatFileSize(savings.diffBytes)} Saved`
                    : formatFileSize(compressedBlob.size)}
                </div>
                <div className="text-sm text-secondary">
                  {formatFileSize(file.size)} → {formatFileSize(compressedBlob.size)}
                </div>
                {!savings.isSmaller && level === "lossless" && (
                  <p className="text-secondary text-sm">
                    This PDF already uses tight streams. Switch to Balanced or Strong mode to shrink embedded images further.
                  </p>
                )}
              </div>
            )}

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Compression Level</h3>

              <div className="flex-col-gap">
                <span className="form-label">Optimization Preset</span>
                <SegmentedControl
                  value={level}
                  onValueChange={(val) => {
                    const next = val as CompressLevel;
                    setLevel(next);
                    if (next === "balanced") setJpegQuality(72);
                    if (next === "strong") setJpegQuality(48);
                    setCompressedBlob(null);
                  }}
                  fullWidth
                  options={[
                    { value: "lossless", label: "Lossless" },
                    { value: "balanced", label: "Balanced" },
                    { value: "strong", label: "Strong" },
                  ]}
                />
                <p className="text-secondary text-sm">
                  {level === "lossless"
                    ? "Preserves selectable vector text and re-packs PDF streams without rasterizing."
                    : level === "balanced"
                    ? "Recommended for scans & image-heavy PDFs. Crisp readability with major byte savings."
                    : "Maximum reduction for strict upload limits on job, visa, and academic portals."}
                </p>
              </div>

              {level !== "lossless" && (
                <div className="slider-wrapper">
                  <Slider
                    label="Page Image Quality"
                    value={jpegQuality}
                    min={25}
                    max={92}
                    step={1}
                    showValue
                    format={(v) => `${v}%`}
                    onValueChange={(val) => {
                      setJpegQuality(typeof val === "number" ? val : val[0]);
                      setCompressedBlob(null);
                    }}
                  />
                </div>
              )}

              <div className="sidebar-actions-group">
                {compressedBlob ? (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      type="button"
                      onClick={handleDownload}
                    >
                      <Download size={16} /> Download Compressed PDF
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      type="button"
                      onClick={compressPdf}
                      loading={isProcessing}
                      disabled={isProcessing}
                    >
                      <Minimize2 size={16} /> Re-compress PDF
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    onClick={compressPdf}
                    loading={isProcessing}
                    disabled={isProcessing || pageCount === 0}
                  >
                    <Minimize2 size={16} />
                    {isProcessing ? "Compressing..." : "Compress PDF"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
