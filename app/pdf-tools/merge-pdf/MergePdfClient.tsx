"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, FilePlus, ArrowUp, ArrowDown, Trash2, Download, CheckCircle, AlertCircle, FileText } from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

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
        hidden
      />

      {errorMsg && (
        <div className="notice-box notice-danger">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {pdfList.length === 0 ? (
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
          <h2 className="upload-title">Drop PDF files here to merge into one</h2>
          <p className="upload-subtitle">Combine multiple PDF documents in any order. 100% private & client-side.</p>
          <Button variant="primary" size="md">
            Select PDF Files
          </Button>
        </div>
      ) : (
        <div>
          <div className="flex-row-between flex-wrap-gap">
            <div className="flex-align-gap-sm flex-wrap-gap">
              <h3 className="hub-card-title">
                {pdfList.length} Documents Selected
              </h3>
              <Badge tone="info" size="sm" pill>
                {totalPages} Total Pages
              </Badge>
              <p className="text-secondary text-sm">
                Drag or use arrows to rearrange sequence before combining.
              </p>
            </div>
            <div className="flex-align-gap-sm">
              <Button
                variant="secondary"
                size="sm"
                className="flex-align-center"
                onClick={() => fileInputRef.current?.click()}
              >
                <FilePlus size={16} /> Add More PDFs
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPdfList([]);
                  setMergedBlobUrl(null);
                }}
              >
                <Trash2 size={16} /> Clear All
              </Button>
            </div>
          </div>

          {/* List of PDFs */}
          <div className="flex-col-gap">
            {pdfList.map((item, idx) => (
              <div key={item.id} className="pdf-item-row">
                <div className="flex-align-gap truncate-text">
                  <span className="pdf-item-index">
                    {idx + 1}
                  </span>
                  <FileText size={20} className="text-danger" />
                  <div className="truncate-text">
                    <div className="font-semibold text-foreground truncate-text">
                      {item.name}
                    </div>
                    <div className="text-secondary text-xs flex-align-gap-sm">
                      <span>{formatBytes(item.size)}</span>
                      {item.pageCount ? (
                        <Badge tone="neutral" size="sm" pill>
                          {item.pageCount} pages
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex-align-gap-sm">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={idx === 0}
                    onClick={() => moveUp(idx)}
                    title="Move Up"
                  >
                    <ArrowUp size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={idx === pdfList.length - 1}
                    onClick={() => moveDown(idx)}
                    title="Move Down"
                  >
                    <ArrowDown size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                    title="Remove"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Merge Action / Result Bar */}
          <div className="pdf-control-bar">
            <div />
            {mergedBlobUrl ? (
              <div className="flex-align-gap-lg">
                <span className="text-success font-semibold flex-align-center">
                  <CheckCircle size={18} /> Merged Successfully!
                </span>
                <Button
                  variant="primary"
                  size="md"
                  className="flex-align-center"
                  onClick={downloadMerged}
                >
                  <Download size={18} /> Download Merged PDF
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="md"
                disabled={isProcessing || pdfList.length < 2}
                onClick={mergePdfs}
              >
                {isProcessing ? "Merging in Browser..." : `Merge ${pdfList.length} Documents`}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
