"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Upload, Copy, Check, FileText, Image as ImageIcon, Download, Trash2 } from "lucide-react";

export default function ImageToBase64Client() {
  const [dataUri, setDataUri] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<number>(0);
  const [mimeType, setMimeType] = useState<string>("");
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/") && !file.name.endsWith(".svg")) {
      alert("Please upload a valid image file (PNG, JPG, WebP, SVG, GIF, etc.)");
      return;
    }
    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type || "image/png");

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setDataUri(result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const rawBase64 = dataUri.split(",")[1] || "";
  const htmlSnippet = `<img src="${dataUri}" alt="${fileName || 'embedded-image'}" />`;
  const cssSnippet = `background-image: url("${dataUri}");`;

  const downloadTextFile = () => {
    const blob = new Blob([dataUri], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileName ? fileName.split(".")[0] : "image"}_base64.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setDataUri("");
    setFileName("");
    setFileSize(0);
    setMimeType("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="tool-client-card">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.svg"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {!dataUri ? (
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
          <h2 className="upload-title">Drop your image here to encode into Base64</h2>
          <p className="upload-subtitle">Supports PNG, JPG, WebP, SVG, GIF, BMP, and ICO (Up to 50MB)</p>
          <button type="button" className="btn-primary" style={{ marginTop: "1rem" }}>
            Select Image
          </button>
        </div>
      ) : (
        <div className="tool-workspace-grid">
          {/* Left preview card */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <ImageIcon size={18} /> Image Preview
              </h3>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={handleReset}
                title="Upload another image"
              >
                <Trash2 size={16} /> Reset
              </button>
            </div>

            <div className="preview-image-container" style={{ maxHeight: "320px", display: "flex", justifyContent: "center", alignItems: "center", background: "#f8fafc", borderRadius: "12px", padding: "1rem", overflow: "hidden" }}>
              <img
                src={dataUri}
                alt="Uploaded preview"
                style={{ maxWidth: "100%", maxHeight: "280px", objectFit: "contain", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
              />
            </div>

            <div className="metadata-strip" style={{ marginTop: "1.25rem", padding: "0.85rem", background: "#f1f5f9", borderRadius: "8px", fontSize: "0.875rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748b" }}>File Name:</span>
                <span style={{ fontWeight: 600, color: "#1e293b", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fileName}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748b" }}>Original Size:</span>
                <span style={{ fontWeight: 600, color: "#1e293b" }}>{formatBytes(fileSize)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ color: "#64748b" }}>Base64 String Size:</span>
                <span style={{ fontWeight: 600, color: "#2563eb" }}>{formatBytes(dataUri.length)} (+33% encoding overhead)</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#64748b" }}>MIME Type:</span>
                <span style={{ fontWeight: 600, color: "#1e293b" }}>{mimeType}</span>
              </div>
            </div>
          </div>

          {/* Right output card */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <FileText size={18} /> Base64 Formats & Export
              </h3>
              <button
                type="button"
                className="btn-outline-sm"
                onClick={downloadTextFile}
                title="Download text file with full Base64 string"
              >
                <Download size={15} /> Download .txt
              </button>
            </div>

            {/* Format 1: Full Data URI */}
            <div className="code-block-card" style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "#334155" }}>Data URI (RFC 2397):</span>
                <button
                  type="button"
                  className="btn-copy-chip"
                  onClick={() => copyToClipboard(dataUri, "datauri")}
                >
                  {copiedType === "datauri" ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                  <span>{copiedType === "datauri" ? "Copied!" : "Copy Data URI"}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={dataUri}
                rows={3}
                style={{ width: "100%", fontFamily: "monospace", fontSize: "0.8rem", padding: "0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", resize: "none", background: "#fff" }}
              />
            </div>

            {/* Format 2: HTML Image Tag */}
            <div className="code-block-card" style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "#334155" }}>HTML &lt;img&gt; Embed:</span>
                <button
                  type="button"
                  className="btn-copy-chip"
                  onClick={() => copyToClipboard(htmlSnippet, "html")}
                >
                  {copiedType === "html" ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                  <span>{copiedType === "html" ? "Copied!" : "Copy HTML"}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={htmlSnippet}
                rows={2}
                style={{ width: "100%", fontFamily: "monospace", fontSize: "0.8rem", padding: "0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", resize: "none", background: "#fff" }}
              />
            </div>

            {/* Format 3: CSS Background Image */}
            <div className="code-block-card" style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "#334155" }}>CSS background-image:</span>
                <button
                  type="button"
                  className="btn-copy-chip"
                  onClick={() => copyToClipboard(cssSnippet, "css")}
                >
                  {copiedType === "css" ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                  <span>{copiedType === "css" ? "Copied!" : "Copy CSS"}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={cssSnippet}
                rows={2}
                style={{ width: "100%", fontFamily: "monospace", fontSize: "0.8rem", padding: "0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", resize: "none", background: "#fff" }}
              />
            </div>

            {/* Format 4: Raw Base64 string */}
            <div className="code-block-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "#334155" }}>Raw Base64 (Payload only):</span>
                <button
                  type="button"
                  className="btn-copy-chip"
                  onClick={() => copyToClipboard(rawBase64, "raw")}
                >
                  {copiedType === "raw" ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                  <span>{copiedType === "raw" ? "Copied!" : "Copy Raw"}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={rawBase64.substring(0, 300) + (rawBase64.length > 300 ? "..." : "")}
                rows={2}
                style={{ width: "100%", fontFamily: "monospace", fontSize: "0.8rem", padding: "0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", resize: "none", background: "#fff" }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
