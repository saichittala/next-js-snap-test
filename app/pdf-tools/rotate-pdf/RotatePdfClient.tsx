"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { PDFDocument, degrees } from "pdf-lib";
import { saveAs } from "file-saver";
import { RotateCw, RotateCcw, Download, Trash2, FileText, AlertCircle } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

export default function RotatePdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pageRotations, setPageRotations] = useState<number[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPdf = async (selected: File) => {
    setErrorMsg(null);
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Please select a valid PDF file.");
      return;
    }
    try {
      const buf = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setFile(selected);
      setPageRotations(Array.from({ length: count }, () => 0));
    } catch {
      setErrorMsg("Could not read this PDF. It may be corrupted or encrypted.");
    }
  };

  const rotateAll = (delta: number) => {
    setPageRotations((prev) => prev.map((r) => (r + delta + 360) % 360));
  };

  const rotatePage = (idx: number, delta: number) => {
    setPageRotations((prev) =>
      prev.map((r, i) => (i === idx ? (r + delta + 360) % 360 : r))
    );
  };

  const handleDownload = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const pages = doc.getPages();
      pages.forEach((page, i) => {
        const added = pageRotations[i] ?? 0;
        if (added !== 0) {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + added) % 360));
        }
      });
      const bytes = await doc.save();
      const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
      const baseName = file.name.replace(/\.pdf$/i, "");
      saveAs(blob, `${baseName}-rotated.pdf`);
    } catch {
      setErrorMsg("Failed to save rotated PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      loadPdf(e.target.files[0]);
      e.target.value = "";
    }
  };

  return (
    <div className="tool-workspace">
      {errorMsg && (
        <div className="notice-box notice-danger" role="alert" style={{ marginBottom: "16px" }}>
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!file ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files[0]) loadPdf(e.dataTransfer.files[0]);
          }}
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
            <RotateCw width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select a PDF document to rotate pages</h3>
          <p className="dropzone-hint">Rotate all pages or individual pages 90° / 180° privately in your browser</p>
          <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" hidden onChange={handleFileChange} />
        </div>
      ) : (
        <div className="preview-panel" style={{ padding: "20px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <FileText size={20} />
              <strong>{file.name}</strong>
              <Badge tone="success" size="sm" pill>{pageRotations.length} Pages</Badge>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <Button type="button" variant="secondary" size="sm" onClick={() => rotateAll(-90)}>
                <RotateCcw size={15} className="notice-icon" /> All -90°
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => rotateAll(90)}>
                <RotateCw size={15} className="notice-icon" /> All +90°
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => rotateAll(180)}>
                All 180°
              </Button>
              <Button type="button" variant="primary" size="sm" onClick={handleDownload} disabled={isProcessing}>
                <Download size={15} className="notice-icon" /> {isProcessing ? "Saving..." : "Download Rotated PDF"}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => { setFile(null); setPageRotations([]); }}>
                <Trash2 size={15} className="notice-icon" /> Clear
              </Button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: "14px" }}>
            {pageRotations.map((rot, idx) => (
              <div
                key={idx}
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  border: "1px solid var(--border)",
                  background: "var(--surface-muted)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "76px",
                    height: "96px",
                    borderRadius: "8px",
                    border: "1px solid var(--border-strong)",
                    background: "var(--surface)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `rotate(${rot}deg)`,
                    transition: "transform 0.2s ease",
                    fontWeight: 700,
                    fontSize: "13px",
                  }}
                >
                  <span>P.{idx + 1}</span>
                  <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{rot}°</span>
                </div>
                <div style={{ display: "flex", gap: "6px" }}>
                  <Button type="button" variant="secondary" size="sm" onClick={() => rotatePage(idx, -90)} aria-label={`Rotate page ${idx + 1} left`}>
                    <RotateCcw size={14} />
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => rotatePage(idx, 90)} aria-label={`Rotate page ${idx + 1} right`}>
                    <RotateCw size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
