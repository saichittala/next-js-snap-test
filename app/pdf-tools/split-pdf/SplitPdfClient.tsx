"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, Scissors, FileText, Download, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";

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
          <h2 className="upload-title">Drop your multi-page PDF here to split</h2>
          <p className="upload-subtitle">Extract custom page ranges or separate all pages into individual files.</p>
          <Button variant="primary" size="md">
            Select PDF File
          </Button>
        </div>
      ) : (
        <div className="tool-workspace-grid">
          {/* Left panel: File Info */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title flex-align-center">
                <FileText size={18} /> Document Details
              </h3>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RefreshCw size={15} /> Choose Another
              </Button>
            </div>

            <div className="metadata-strip-box">
              <div className="font-bold text-foreground truncate-text">
                {file.name}
              </div>
              <div className="flex-align-gap-lg text-secondary text-sm">
                <span><strong>Pages:</strong> <Badge tone="info" size="sm" pill>{pageCount}</Badge></span>
                <span><strong>Size:</strong> <Badge tone="neutral" size="sm" pill>{(file.size / (1024 * 1024)).toFixed(2)} MB</Badge></span>
              </div>
            </div>

            <div className="tool-seo-section">
              <label className="form-label">
                Select Splitting Method:
              </label>
              <SegmentedControl
                value={splitMode}
                onValueChange={(val) => setSplitMode(val as "range" | "all")}
                options={[
                  { value: "range", label: "Extract Custom Range" },
                  { value: "all", label: "Separate All Pages (ZIP)" },
                ]}
              />
            </div>
          </div>

          {/* Right panel: Controls & Action */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title flex-align-center">
                <Scissors size={18} /> Split Configuration
              </h3>
            </div>

            {splitMode === "range" ? (
              <div className="tool-seo-section">
                <label className="form-label">
                  Pages to Extract (1 to {pageCount}):
                </label>
                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8"
                  className="form-input"
                />
                <span className="text-secondary text-xs">
                  Example: <strong>1-4</strong> extracts pages 1 through 4. <strong>1, 3, 5</strong> extracts specific non-consecutive pages.
                </span>
              </div>
            ) : (
              <div className="metadata-strip-box">
                This will split your document into <strong>{pageCount} separate PDF files</strong> and package them into a downloadable .zip archive.
              </div>
            )}

            {downloadUrl ? (
              <div className="notice-box notice-success notice-success-centered">
                <CheckCircle size={32} className="text-success" />
                <h4 className="font-bold text-success">Splitting Complete!</h4>
                <Button
                  variant="primary"
                  size="md"
                  className="flex-align-center"
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = downloadUrl;
                    link.download = downloadFilename;
                    link.click();
                  }}
                >
                  <Download size={18} /> Download {downloadFilename}
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="md"
                className="w-full flex-align-center"
                disabled={isProcessing}
                onClick={executeSplit}
              >
                {isProcessing ? "Extracting Pages..." : splitMode === "range" ? "Extract Selected Pages" : `Split into ${pageCount} PDFs`}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
