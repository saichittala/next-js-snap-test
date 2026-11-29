"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, FilePlus, ArrowUp, ArrowDown, Trash2, Download, CheckCircle, AlertCircle, FileText } from "lucide-react";
import { PDFDocument } from "pdf-lib";

interface PdfItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount?: number;
}

export default function MergePdfClient() {
  const [pdfList, setPdfList] = useState<PdfItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mergedBlobUrl, setMergedBlobUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | File[]) => {
    setErrorMsg(null);
    const newItems: PdfItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        continue;
      }
      try {
        const buffer = await f.arrayBuffer();
        const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        newItems.push({
          id: `${Date.now()}-${Math.random()}`,
          file: f,
          name: f.name,
          size: f.size,
          pageCount: doc.getPageCount(),
        });
      } catch {
        // If encrypted or corrupt, still add but without pageCount
        newItems.push({
          id: `${Date.now()}-${Math.random()}`,
          file: f,
          name: f.name,
          size: f.size,
        });
      }
    }

    if (newItems.length === 0) {
      setErrorMsg("Please select valid, uncorrupted PDF documents.");
      return;
    }

    setPdfList((prev) => [...prev, ...newItems]);
    setMergedBlobUrl(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    setPdfList((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const moveDown = (index: number) => {
    if (index === pdfList.length - 1) return;
    setPdfList((prev) => {
      const copy = [...prev];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setPdfList((prev) => prev.filter((item) => item.id !== id));
    setMergedBlobUrl(null);
  };

  const mergePdfs = async () => {
    if (pdfList.length < 2) {
      setErrorMsg("Please upload at least 2 PDF documents to merge.");
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const item of pdfList) {
        const buffer = await item.file.arrayBuffer();
        const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
        const pageIndices = pdf.getPageIndices();
        const copiedPages = await mergedPdf.copyPages(pdf, pageIndices);
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setMergedBlobUrl(url);
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to merge documents. One or more PDFs may be password-protected or corrupt.");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadMerged = () => {
    if (!mergedBlobUrl) return;
    const link = document.createElement("a");
    link.href = mergedBlobUrl;
    link.download = `snapimg_merged_${Date.now()}.pdf`;
    link.click();
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const totalPages = pdfList.reduce((acc, item) => acc + (item.pageCount || 1), 0);

  return (
    <div className="tool-client-card">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        multiple
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {errorMsg && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", padding: "0.85rem", borderRadius: "8px", color: "#dc2626", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {pdfList.length === 0 ? (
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
          <h2 className="upload-title">Drop PDF files here to merge into one</h2>
          <p className="upload-subtitle">Combine multiple PDF documents in any order. 100% private & client-side.</p>
          <button type="button" className="btn-primary" style={{ marginTop: "1rem" }}>
            Select PDF Files
          </button>
        </div>
      ) : (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "#1e293b" }}>
                {pdfList.length} Documents Selected ({totalPages} Total Pages)
              </h3>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
                Drag or use arrows to rearrange sequence before combining.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <FilePlus size={16} /> Add More PDFs
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => {
                  setPdfList([]);
                  setMergedBlobUrl(null);
                }}
              >
                <Trash2 size={16} /> Clear All
              </button>
            </div>
          </div>

          {/* List of PDFs */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "1.5rem" }}>
            {pdfList.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0.85rem 1rem",
                  background: "#f8fafc",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", overflow: "hidden" }}>
                  <span
                    style={{
                      background: "#e0e7ff",
                      color: "#4f46e5",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <FileText size={20} color="#dc2626" style={{ flexShrink: 0 }} />
                  <div style={{ overflow: "hidden" }}>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", color: "#1e293b", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                      {formatBytes(item.size)} {item.pageCount ? `• ${item.pageCount} pages` : ""}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveUp(idx)}
                    style={{ padding: "0.35rem", background: "none", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: idx === 0 ? "not-allowed" : "pointer", opacity: idx === 0 ? 0.4 : 1 }}
                    title="Move Up"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === pdfList.length - 1}
                    onClick={() => moveDown(idx)}
                    style={{ padding: "0.35rem", background: "none", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: idx === pdfList.length - 1 ? "not-allowed" : "pointer", opacity: idx === pdfList.length - 1 ? 0.4 : 1 }}
                    title="Move Down"
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    style={{ padding: "0.35rem", background: "none", border: "1px solid #fecaca", borderRadius: "6px", cursor: "pointer", color: "#ef4444" }}
                    title="Remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Merge Action / Result Bar */}
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "1rem", paddingTop: "1rem", borderTop: "1px solid #e2e8f0" }}>
            {mergedBlobUrl ? (
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <span style={{ color: "#16a34a", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <CheckCircle size={18} /> Merged Successfully!
                </span>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={downloadMerged}
                  style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
                >
                  <Download size={18} /> Download Merged PDF
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary"
                disabled={isProcessing || pdfList.length < 2}
                onClick={mergePdfs}
                style={{ opacity: pdfList.length < 2 ? 0.6 : 1 }}
              >
                {isProcessing ? "Merging in Browser..." : `Merge ${pdfList.length} Documents`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
