"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, Scissors, FileText, Download, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

export default function SplitPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [splitMode, setSplitMode] = useState<"range" | "all">("range");
  const [rangeInput, setRangeInput] = useState<string>("1");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (f: File) => {
    setErrorMsg(null);
    setDownloadUrl(null);
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Please upload a valid PDF document.");
      return;
    }

    try {
      const buffer = await f.arrayBuffer();
      const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const count = doc.getPageCount();
      if (count < 2) {
        setErrorMsg("This PDF only contains 1 page. Splitting requires a document with multiple pages.");
      }
      setFile(f);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(count, 3)}` : "1");
    } catch {
      setErrorMsg("Could not read PDF. It might be password-protected or corrupt.");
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

  const parseRanges = (input: string, maxPages: number): number[] => {
    const indices = new Set<number>();
    const parts = input.split(",").map((p) => p.trim()).filter(Boolean);

    for (const part of parts) {
      if (part.includes("-")) {
        const [startStr, endStr] = part.split("-").map((s) => s.trim());
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          const from = Math.max(1, Math.min(start, end));
          const to = Math.min(maxPages, Math.max(start, end));
          for (let p = from; p <= to; p++) {
            indices.add(p - 1); // 0-based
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
        const selectedIndices = parseRanges(rangeInput, pageCount);
        if (selectedIndices.length === 0) {
          setErrorMsg(`Please enter valid page numbers between 1 and ${pageCount}.`);
          setIsProcessing(false);
          return;
        }

        const newPdf = await PDFDocument.create();
        const copied = await newPdf.copyPages(sourcePdf, selectedIndices);
        copied.forEach((p) => newPdf.addPage(p));

        const bytes = await newPdf.save();
        const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setDownloadFilename(`${baseName}_extracted_pages.pdf`);
      } else {
        // Split every page into separate PDF inside a ZIP
        const zip = new JSZip();
        for (let i = 0; i < pageCount; i++) {
          const singleDoc = await PDFDocument.create();
          const [copiedPage] = await singleDoc.copyPages(sourcePdf, [i]);
          singleDoc.addPage(copiedPage);
          const pageBytes = await singleDoc.save();
          zip.file(`${baseName}_page_${i + 1}.pdf`, pageBytes);
        }

        const zipBlob = await zip.generateAsync({ type: "blob" });
        const url = URL.createObjectURL(zipBlob);
        setDownloadUrl(url);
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
    setFile(null);
    setPageCount(0);
    setDownloadUrl(null);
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
          <h2 className="upload-title">Drop your multi-page PDF here to split</h2>
          <p className="upload-subtitle">Extract custom page ranges or separate all pages into individual files.</p>
          <button type="button" className="btn-primary" style={{ marginTop: "1rem" }}>
            Select PDF File
          </button>
        </div>
      ) : (
        <div className="tool-workspace-grid">
          {/* Left panel: File Info */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <FileText size={18} /> Document Details
              </h3>
              <button type="button" className="btn-ghost-sm" onClick={handleReset}>
                <RefreshCw size={15} /> Choose Another
              </button>
            </div>

            <div style={{ padding: "1.25rem", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 700, fontSize: "1.05rem", color: "#1e293b", marginBottom: "0.5rem", wordBreak: "break-all" }}>
                {file.name}
              </div>
              <div style={{ display: "flex", gap: "1rem", color: "#64748b", fontSize: "0.875rem" }}>
                <span><strong>Pages:</strong> {pageCount}</span>
                <span><strong>Size:</strong> {(file.size / (1024 * 1024)).toFixed(2)} MB</span>
              </div>
            </div>

            <div style={{ marginTop: "1.5rem" }}>
              <label style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", color: "#334155", marginBottom: "0.5rem" }}>
                Select Splitting Method:
              </label>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.75rem", background: splitMode === "range" ? "#eff6ff" : "#fff", border: splitMode === "range" ? "1px solid #3b82f6" : "1px solid #e2e8f0", borderRadius: "8px", cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="splitMode"
                    checked={splitMode === "range"}
                    onChange={() => setSplitMode("range")}
                  />
                  <div>
                    <span style={{ fontWeight: 600, color: "#1e293b", display: "block" }}>Extract Custom Page Range</span>
                    <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Specify exact pages or intervals (e.g. 1-3, 5)</span>
                  </div>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.75rem", background: splitMode === "all" ? "#eff6ff" : "#fff", border: splitMode === "all" ? "1px solid #3b82f6" : "1px solid #e2e8f0", borderRadius: "8px", cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="splitMode"
                    checked={splitMode === "all"}
                    onChange={() => setSplitMode("all")}
                  />
                  <div>
                    <span style={{ fontWeight: 600, color: "#1e293b", display: "block" }}>Separate All Pages into ZIP</span>
                    <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Extract every single page into its own individual PDF</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right panel: Controls & Action */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <Scissors size={18} /> Split Configuration
              </h3>
            </div>

            {splitMode === "range" ? (
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ display: "block", fontWeight: 600, fontSize: "0.9rem", color: "#334155", marginBottom: "0.4rem" }}>
                  Pages to Extract (1 to {pageCount}):
                </label>
                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8"
                  style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "1rem", fontWeight: 500 }}
                />
                <span style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "0.4rem", display: "block" }}>
                  Example: <strong>1-4</strong> extracts pages 1 through 4. <strong>1, 3, 5</strong> extracts specific non-consecutive pages.
                </span>
              </div>
            ) : (
              <div style={{ padding: "1rem", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "1.5rem", fontSize: "0.875rem", color: "#475569" }}>
                This will split your document into <strong>{pageCount} separate PDF files</strong> and package them into a downloadable .zip archive.
              </div>
            )}

            {downloadUrl ? (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "1.25rem", borderRadius: "8px", textAlign: "center" }}>
                <CheckCircle size={32} color="#16a34a" style={{ margin: "0 auto 0.5rem" }} />
                <h4 style={{ margin: "0 0 0.5rem", color: "#166534", fontWeight: 700 }}>Splitting Complete!</h4>
                <a
                  href={downloadUrl}
                  download={downloadFilename}
                  className="btn-primary"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}
                >
                  <Download size={18} /> Download {downloadFilename}
                </a>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary"
                disabled={isProcessing}
                onClick={executeSplit}
                style={{ width: "100%", padding: "0.9rem" }}
              >
                {isProcessing ? "Extracting Pages..." : splitMode === "range" ? "Extract Selected Pages" : `Split into ${pageCount} PDFs`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
