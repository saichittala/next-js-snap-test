"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from "react";
import {
  UploadCloud,
  Scissors,
  Download,
  CheckCircle2,
  AlertCircle,
  Trash2,
  FileText,
} from "lucide-react";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";

interface PageThumb {
  pageNumber: number;
  dataUrl: string | null;
}

function parseRanges(input: string, maxPages: number): number[] {
  const indices = new Set<number>();
  const parts = input
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end)) {
        const from = Math.max(1, Math.min(start, end));
        const to = Math.min(maxPages, Math.max(start, end));
        for (let p = from; p <= to; p++) {
          indices.add(p - 1);
        }
      }
    } else {
      const page = parseInt(part, 10);
      if (!isNaN(page) && page >= 1 && page <= maxPages) {
        indices.add(page - 1);
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

function formatPagesToRange(zeroBasedIndices: number[]): string {
  if (zeroBasedIndices.length === 0) return "";
  const sorted = [...zeroBasedIndices].sort((a, b) => a - b).map((i) => i + 1);
  const ranges: string[] = [];
  let start = sorted[0];
  let end = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      ranges.push(start === end ? `${start}` : `${start}-${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  ranges.push(start === end ? `${start}` : `${start}-${end}`);
  return ranges.join(", ");
}

export default function SplitPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [pageThumbs, setPageThumbs] = useState<PageThumb[]>([]);
  const [splitMode, setSplitMode] = useState<"range" | "all">("range");
  const [rangeInput, setRangeInput] = useState<string>("1");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadBlob, setDownloadBlob] = useState<Blob | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbJobRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      thumbJobRef.current += 1;
    };
  }, []);

  const renderThumbnails = async (f: File, totalPages: number) => {
    const jobId = ++thumbJobRef.current;
    const placeholders: PageThumb[] = Array.from({ length: totalPages }, (_, idx) => ({
      pageNumber: idx + 1,
      dataUrl: null,
    }));
    setPageThumbs(placeholders);

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      const buffer = await f.arrayBuffer();
      if (jobId !== thumbJobRef.current) return;

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
      });
      const pdf = await loadingTask.promise;
      const limit = Math.min(pdf.numPages, 40);

      for (let i = 1; i <= limit; i++) {
        if (jobId !== thumbJobRef.current) return;
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.45 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          // @ts-expect-error pdfjs canvas typing
          await page.render({ canvasContext: ctx, viewport }).promise;
          if (jobId !== thumbJobRef.current) return;
          const url = canvas.toDataURL("image/jpeg", 0.75);
          setPageThumbs((prev) =>
            prev.map((p) => (p.pageNumber === i ? { ...p, dataUrl: url } : p))
          );
        }
      }
    } catch {
      // Non-fatal: page cards still render with page numbers
    }
  };

  const handleFile = async (f: File) => {
    setErrorMsg(null);
    setDownloadBlob(null);
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Please upload a valid PDF document.");
      return;
    }

    try {
      const buffer = await f.arrayBuffer();
      const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const count = doc.getPageCount();
      if (count < 2) {
        setErrorMsg(
          "This PDF only contains 1 page. Splitting requires a document with multiple pages."
        );
      }
      setFile(f);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(count, 3)}` : "1");
      renderThumbnails(f, count);
    } catch {
      setErrorMsg("Could not read PDF. It might be password-protected or corrupt.");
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

  const selectedIndices = pageCount > 0 ? parseRanges(rangeInput, pageCount) : [];

  const togglePageSelection = (pageNum: number) => {
    if (splitMode !== "range") return;
    const zeroIdx = pageNum - 1;
    const set = new Set(selectedIndices);
    if (set.has(zeroIdx)) {
      set.delete(zeroIdx);
    } else {
      set.add(zeroIdx);
    }
    setRangeInput(formatPagesToRange(Array.from(set)));
    setDownloadBlob(null);
  };

  const executeSplit = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const buffer = await file.arrayBuffer();
      const sourcePdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const baseName = file.name.replace(/\.pdf$/i, "");

      if (splitMode === "range") {
        const indices = parseRanges(rangeInput, pageCount);
        if (indices.length === 0) {
          setErrorMsg(`Please enter valid page numbers between 1 and ${pageCount}.`);
          setIsProcessing(false);
          return;
        }

        const newPdf = await PDFDocument.create();
        const copied = await newPdf.copyPages(sourcePdf, indices);
        copied.forEach((p) => newPdf.addPage(p));

        const bytes = await newPdf.save();
        const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        setDownloadBlob(blob);
        setDownloadFilename(`${baseName}_extracted_pages.pdf`);
      } else {
        const zip = new JSZip();
        for (let i = 0; i < pageCount; i++) {
          const singleDoc = await PDFDocument.create();
          const [copiedPage] = await singleDoc.copyPages(sourcePdf, [i]);
          singleDoc.addPage(copiedPage);
          const pageBytes = await singleDoc.save();
          zip.file(`${baseName}_page_${i + 1}.pdf`, pageBytes);
        }

        const zipBlob = await zip.generateAsync({ type: "blob" });
        setDownloadBlob(zipBlob);
        setDownloadFilename(`${baseName}_all_pages.zip`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to split document. Please check if the PDF is password-protected.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    thumbJobRef.current += 1;
    setFile(null);
    setPageCount(0);
    setPageThumbs([]);
    setDownloadBlob(null);
    setDownloadFilename("");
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
          <h3 className="dropzone-heading">Drop a multi-page PDF to split</h3>
          <p className="dropzone-hint">
            Extract custom page ranges or separate all pages into individual files
          </p>
          <Button variant="primary" size="md" type="button">
            Select PDF File
          </Button>
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Left Panel: Page Previews */}
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <h3>Document Pages ({pageCount})</h3>
                  {splitMode === "range" ? (
                    <Badge tone="info" size="sm" pill>
                      {selectedIndices.length} selected
                    </Badge>
                  ) : (
                    <Badge tone="info" size="sm" pill>
                      All {pageCount} pages
                    </Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={handleReset}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              <div className="pdf-page-grid">
                {pageThumbs.map((thumb) => {
                  const isSelected =
                    splitMode === "all" || selectedIndices.includes(thumb.pageNumber - 1);
                  return (
                    <div
                      key={thumb.pageNumber}
                      className={`pdf-page-card ${isSelected ? "pdf-page-card-selected" : ""}`}
                    >
                      <div className="pdf-page-preview">
                        {thumb.dataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb.dataUrl} alt={`Page ${thumb.pageNumber}`} />
                        ) : (
                          <FileText size={32} className="text-secondary" />
                        )}
                        <span className="pdf-page-badge">Page {thumb.pageNumber}</span>
                      </div>
                      <div className="pdf-page-meta">
                        <Badge
                          tone={isSelected ? "info" : "neutral"}
                          size="sm"
                          pill
                        >
                          {isSelected ? "Included" : "Skipped"}
                        </Badge>
                        {splitMode === "range" && (
                          <Button
                            variant={isSelected ? "secondary" : "ghost"}
                            size="sm"
                            type="button"
                            onClick={() => togglePageSelection(thumb.pageNumber)}
                          >
                            {isSelected ? "Remove" : "Select"}
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Controls & Actions */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Document Details</h3>
              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">File Name</span>
                  <span className="metadata-value truncate-text">{file.name}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Total Pages</span>
                  <span className="metadata-value">{pageCount}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Size</span>
                  <span className="metadata-value">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Split Configuration</h3>
              <SegmentedControl
                value={splitMode}
                onValueChange={(val) => {
                  setSplitMode(val as "range" | "all");
                  setDownloadBlob(null);
                }}
                fullWidth
                options={[
                  { value: "range", label: "Custom Range" },
                  { value: "all", label: "All Pages (ZIP)" },
                ]}
              />

              {splitMode === "range" ? (
                <div className="flex-col-gap">
                  <label className="form-label" htmlFor="split-page-range">
                    Pages to Extract (1 to {pageCount})
                  </label>
                  <input
                    id="split-page-range"
                    type="text"
                    value={rangeInput}
                    onChange={(e) => {
                      setRangeInput(e.target.value);
                      setDownloadBlob(null);
                    }}
                    placeholder="e.g. 1-3, 5, 8"
                    className="form-input"
                  />
                  <p className="text-secondary text-sm">
                    Use commas and hyphens (e.g. 1-4, 6) or click pages on the left.
                  </p>
                </div>
              ) : (
                <div className="metadata-strip-box">
                  Splits into <strong>{pageCount} individual PDF files</strong> packaged in a single .zip archive.
                </div>
              )}
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Export</h3>
              {downloadBlob && (
                <div className="notice-box notice-success">
                  <CheckCircle2 size={18} className="notice-icon" />
                  <span>Ready to download {downloadFilename}</span>
                </div>
              )}
              <div className="sidebar-actions-group">
                {downloadBlob ? (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      type="button"
                      onClick={() => saveAs(downloadBlob, downloadFilename)}
                    >
                      <Download size={16} /> Download {splitMode === "all" ? "ZIP" : "PDF"}
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      type="button"
                      onClick={executeSplit}
                      loading={isProcessing}
                      disabled={isProcessing}
                    >
                      <Scissors size={15} /> Re-split PDF
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    loading={isProcessing}
                    disabled={isProcessing}
                    onClick={executeSplit}
                  >
                    <Scissors size={16} />
                    {isProcessing
                      ? "Extracting Pages..."
                      : splitMode === "range"
                      ? `Extract ${selectedIndices.length || 0} Pages`
                      : `Split into ${pageCount} PDFs`}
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
