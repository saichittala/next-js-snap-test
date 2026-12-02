"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from "react";
import {
  UploadCloud,
  FilePlus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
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
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      setMergedBlob(null);
    };
  }, []);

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
    setMergedBlob(null);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      e.target.value = "";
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
    setMergedBlob(null);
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
    setMergedBlob(null);
  };

  const removeItem = (id: string) => {
    setPdfList((prev) => prev.filter((item) => item.id !== id));
    setMergedBlob(null);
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
      setMergedBlob(blob);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        "Failed to merge documents. One or more PDFs may be password-protected or corrupt."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadMerged = () => {
    if (!mergedBlob) return;
    saveAs(mergedBlob, `snapimg_merged_${Date.now()}.pdf`);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const totalPages = pdfList.reduce((acc, item) => acc + (item.pageCount || 1), 0);
  const totalBytes = pdfList.reduce((acc, item) => acc + item.size, 0);

  return (
    <div className="tool-workspace">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        multiple
        onChange={handleFileChange}
        hidden
      />

      {errorMsg && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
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
          <h3 className="dropzone-heading">Drop PDF files to merge into one</h3>
          <p className="dropzone-hint">
            Combine multiple PDF documents in any order
          </p>
          <Button variant="primary" size="md" type="button">
            Select PDF Files
          </Button>
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Left Panel: Ordered PDF Queue */}
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <h3>Uploaded PDFs ({pdfList.length})</h3>
                  <Badge tone="info" size="sm" pill>
                    {totalPages} Total Pages
                  </Badge>
                </div>
                <div className="flex-align-gap-sm">
                  <Button
                    variant="secondary"
                    size="sm"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FilePlus size={14} /> Add More
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={() => {
                      setPdfList([]);
                      setMergedBlob(null);
                      setErrorMsg(null);
                    }}
                  >
                    <Trash2 size={14} className="notice-icon" /> Reset
                  </Button>
                </div>
              </div>

              <div className="flex-col-gap">
                {pdfList.map((item, idx) => (
                  <div key={item.id} className="pdf-item-row">
                    <div className="flex-align-gap truncate-text">
                      <span className="pdf-item-index">{idx + 1}</span>
                      <FileText size={20} className="text-brand" />
                      <div className="truncate-text">
                        <div className="font-semibold text-foreground truncate-text">
                          {item.name}
                        </div>
                        <div className="text-secondary text-sm flex-align-gap-sm">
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
                        aria-label={`Move ${item.name} up`}
                      >
                        <ArrowUp size={15} />
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={idx === pdfList.length - 1}
                        onClick={() => moveDown(idx)}
                        title="Move Down"
                        aria-label={`Move ${item.name} down`}
                      >
                        <ArrowDown size={15} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        title="Remove"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Summary & Merge Action */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Merge Summary</h3>
              <p className="text-secondary text-sm">
                Use the up and down arrows to set the exact order of pages in the combined PDF.
              </p>
              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">Documents</span>
                  <span className="metadata-value">{pdfList.length}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Combined Pages</span>
                  <span className="metadata-value">{totalPages}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Total Input Size</span>
                  <span className="metadata-value">{formatBytes(totalBytes)}</span>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Export Merged PDF</h3>
              {mergedBlob && (
                <div className="notice-box notice-success">
                  <CheckCircle2 size={18} className="notice-icon" />
                  <span>Merged {pdfList.length} PDFs ({formatBytes(mergedBlob.size)})</span>
                </div>
              )}

              <div className="sidebar-actions-group">
                {mergedBlob ? (
                  <>
                    <Button
                      variant="primary"
                      size="lg"
                      type="button"
                      onClick={downloadMerged}
                    >
                      <Download size={16} />
                      Download Merged PDF
                    </Button>
                    <Button
                      variant="secondary"
                      size="md"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FilePlus size={16} />
                      Add More Files
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    loading={isProcessing}
                    disabled={isProcessing || pdfList.length < 2}
                    onClick={mergePdfs}
                  >
                    {isProcessing
                      ? "Merging in Browser..."
                      : `Merge ${pdfList.length} Documents`}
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
