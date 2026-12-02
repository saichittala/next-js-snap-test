"use client";

import React, { useState, useRef, useEffect, useCallback, ChangeEvent } from "react";
import { UploadCloud, Copy, Check, FileText, Image as ImageIcon, Download, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";

export default function ImageToBase64Client() {
  const [dataUri, setDataUri] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<number>(0);
  const [mimeType, setMimeType] = useState<string>("");
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/") && !file.name.toLowerCase().endsWith(".svg")) {
      setErrorMsg("Please upload a valid image file (PNG, JPG, WebP, SVG, GIF, etc.).");
      return;
    }
    setErrorMsg(null);
    setFileName(file.name);
    setFileSize(file.size);
    setMimeType(file.type || "image/png");

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setDataUri(result);
    };
    reader.readAsDataURL(file);
  }, []);

  useEffect(() => {
    consumeWorkflowImages("base64").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        processFile(res.files[0]);
      }
    });
  }, [processFile]);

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
    link.download = `${fileName ? fileName.split(".")[0] : "image"}-base64.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setDataUri("");
    setFileName("");
    setFileSize(0);
    setMimeType("");
    setCopiedType(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="tool-workspace">
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for Base64 encoding"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {errorMsg && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMsg}</span>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,.svg"
        hidden
      />

      {!dataUri ? (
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
          <h3 className="dropzone-heading">Drop your image here to encode into Base64</h3>
          <p className="dropzone-hint">Supports PNG, JPG, WebP, SVG, GIF, BMP, and ICO (Up to 50MB)</p>
          <Button variant="primary" size="md" type="button">
            Select Image
          </Button>
        </div>
      ) : (
        <div className="tool-workspace-grid">
          {/* Left preview card */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title flex-align-center">
                <ImageIcon size={18} /> Image Preview
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                title="Upload another image"
              >
                <Trash2 size={15} /> Reset
              </Button>
            </div>

            <div className="tool-preview-stage preview-stage-medium">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={dataUri}
                alt="Uploaded preview"
                className="tool-preview-img preview-img-medium"
              />
            </div>

            <div className="metadata-strip-box">
              <div className="metadata-row">
                <span className="metadata-label">File Name:</span>
                <span className="metadata-value truncate-text">{fileName}</span>
              </div>
              <div className="metadata-row">
                <span className="metadata-label">Original Size:</span>
                <Badge tone="neutral" size="sm" pill>{formatBytes(fileSize)}</Badge>
              </div>
              <div className="metadata-row">
                <span className="metadata-label">Base64 Payload Size:</span>
                <Badge tone="info" size="sm" pill>{formatBytes(dataUri.length)} (+33% overhead)</Badge>
              </div>
              <div className="metadata-row">
                <span className="metadata-label">MIME Type:</span>
                <Badge tone="info" size="sm" pill>{mimeType}</Badge>
              </div>
            </div>
          </div>

          {/* Right output card */}
          <div className="tool-panel">
            <div className="panel-header">
              <h3 className="panel-title flex-align-center">
                <FileText size={18} /> Base64 Formats & Export
              </h3>
              <Button
                variant="secondary"
                size="sm"
                onClick={downloadTextFile}
                title="Download text file with full Base64 string"
              >
                <Download size={14} /> Download .txt
              </Button>
            </div>

            {/* Format 1: Full Data URI */}
            <div className="code-block-card">
              <div className="flex-row-between">
                <span className="text-sm font-semibold text-foreground">Data URI (RFC 2397):</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(dataUri, "datauri")}
                >
                  {copiedType === "datauri" ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                  <span>{copiedType === "datauri" ? "Copied!" : "Copy Data URI"}</span>
                </Button>
              </div>
              <textarea
                readOnly
                value={dataUri}
                rows={3}
                className="code-block-textarea"
              />
            </div>

            {/* Format 2: HTML Image Tag */}
            <div className="code-block-card">
              <div className="flex-row-between">
                <span className="text-sm font-semibold text-foreground">HTML &lt;img&gt; Embed:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(htmlSnippet, "html")}
                >
                  {copiedType === "html" ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                  <span>{copiedType === "html" ? "Copied!" : "Copy HTML"}</span>
                </Button>
              </div>
              <textarea
                readOnly
                value={htmlSnippet}
                rows={2}
                className="code-block-textarea"
              />
            </div>

            {/* Format 3: CSS Background Image */}
            <div className="code-block-card">
              <div className="flex-row-between">
                <span className="text-sm font-semibold text-foreground">CSS background-image:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(cssSnippet, "css")}
                >
                  {copiedType === "css" ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                  <span>{copiedType === "css" ? "Copied!" : "Copy CSS"}</span>
                </Button>
              </div>
              <textarea
                readOnly
                value={cssSnippet}
                rows={2}
                className="code-block-textarea"
              />
            </div>

            {/* Format 4: Raw Base64 string */}
            <div className="code-block-card">
              <div className="flex-row-between">
                <span className="text-sm font-semibold text-foreground">Raw Base64 (Payload only):</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(rawBase64, "raw")}
                >
                  {copiedType === "raw" ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                  <span>{copiedType === "raw" ? "Copied!" : "Copy Raw"}</span>
                </Button>
              </div>
              <textarea
                readOnly
                value={rawBase64.substring(0, 300) + (rawBase64.length > 300 ? "..." : "")}
                rows={2}
                className="code-block-textarea"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
