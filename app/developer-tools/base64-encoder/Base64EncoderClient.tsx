"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Check, Copy, Download, Trash2, ArrowRightLeft, FileUp, AlertCircle } from "lucide-react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";

export default function Base64EncoderClient() {
  const [activeTab, setActiveTab] = useState<"encode" | "decode" | "file">("encode");
  const [inputText, setInputText] = useState<string>("Hello, SnapImg Developer Suite! 🚀");
  const [outputText, setOutputText] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // UTF-8 safe encode
  const encodeUtf8 = (str: string): string => {
    try {
      const bytes = new TextEncoder().encode(str);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    } catch {
      throw new Error("Unable to encode string into Base64.");
    }
  };

  // UTF-8 safe decode
  const decodeUtf8 = (str: string): string => {
    try {
      const cleanStr = str.trim().replace(/\s+/g, "");
      const binary = atob(cleanStr);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    } catch {
      throw new Error("Invalid Base64 sequence. Please check for corrupted characters or padding.");
    }
  };

  const handleProcess = () => {
    setErrorMsg(null);
    if (!inputText.trim() && activeTab !== "file") {
      setOutputText("");
      return;
    }

    try {
      if (activeTab === "encode") {
        const encoded = encodeUtf8(inputText);
        setOutputText(encoded);
      } else if (activeTab === "decode") {
        const decoded = decodeUtf8(inputText);
        setOutputText(decoded);
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error.message);
      setOutputText("");
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const base64Part = result.includes(",") ? result.split(",")[1] : result;
      setOutputText(base64Part);
    };
    reader.onerror = () => {
      setErrorMsg("Failed to read file.");
    };
    reader.readAsDataURL(file);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `base64_${activeTab}_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Trigger processing on tab change
  const switchTab = (tab: "encode" | "decode" | "file") => {
    setActiveTab(tab);
    setErrorMsg(null);
    setOutputText("");
    if (tab === "encode") {
      setInputText("Hello, SnapImg Developer Suite! 🚀");
    } else if (tab === "decode") {
      setInputText("SGVsbG8sIFNuYXBJbWcgRGV2ZWxvcGVyIFN1aXRlISDwn5mp");
    }
  };

  return (
    <div className="tool-client-card">
      {/* Navigation tabs */}
      <div className="pdf-control-bar">
        <SegmentedControl
          value={activeTab}
          onValueChange={(val) => switchTab(val as "encode" | "decode" | "file")}
          options={[
            { value: "encode", label: "Encode Text to Base64" },
            { value: "decode", label: "Decode Base64 to Text" },
            { value: "file", label: "Encode File to Base64" },
          ]}
        />
      </div>

      {errorMsg && (
        <div className="notice-box notice-danger">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {activeTab === "file" ? (
        <div className="tool-seo-section">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            hidden
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.[0]) {
                const file = e.dataTransfer.files[0];
                setUploadedFileName(file.name);
                const reader = new FileReader();
                reader.onload = (event) => {
                  const result = event.target?.result as string;
                  const base64Part = result.includes(",") ? result.split(",")[1] : result;
                  setOutputText(base64Part);
                };
                reader.onerror = () => setErrorMsg("Failed to read file.");
                reader.readAsDataURL(file);
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`tool-preview-stage dropzone-compact ${isDragging ? "is-dragover" : ""}`}
          >
            <FileUp size={36} className="text-brand" />
            <h4 className="hub-card-title">
              {uploadedFileName ? `Selected: ${uploadedFileName}` : "Click to select any binary or text file"}
            </h4>
            <p className="text-secondary text-sm">
              SSL certs, documents, audio clips, binaries, or archives up to 50MB.
            </p>
          </div>
        </div>
      ) : (
        <div className="tool-seo-section">
          <div className="flex-row-between">
            <label className="form-label">
              {activeTab === "encode" ? "Enter Plain Text to Encode:" : "Paste Base64 String to Decode:"}
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setInputText("");
                setOutputText("");
                setErrorMsg(null);
              }}
            >
              <Trash2 size={14} /> Clear
            </Button>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={5}
            placeholder={activeTab === "encode" ? "Type or paste text..." : "Paste base64 string..."}
            className="code-block-textarea code-editor-box"
          />
          <div className="flex-justify-end">
            <Button
              variant="primary"
              size="md"
              className="flex-align-center"
              onClick={handleProcess}
            >
              <ArrowRightLeft size={16} />
              {activeTab === "encode" ? "Encode to Base64" : "Decode to Plain Text"}
            </Button>
          </div>
        </div>
      )}

      {/* Output card */}
      <div>
        <div className="flex-row-between">
          <div className="flex-align-gap-sm">
            <span className="text-sm font-semibold text-foreground">
              Result Output:
            </span>
            {outputText && (
              <Badge tone="info" size="sm" pill>
                {outputText.length} characters
              </Badge>
            )}
          </div>
          {outputText && (
            <div className="flex-align-center">
              <Button variant="ghost" size="sm" onClick={copyToClipboard}>
                {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                <span>{copied ? "Copied!" : "Copy Result"}</span>
              </Button>
              <Button variant="secondary" size="sm" className="flex-align-center" onClick={downloadText}>
                <Download size={14} /> Save .txt
              </Button>
            </div>
          )}
        </div>

        <textarea
          readOnly
          value={outputText}
          placeholder="Result will appear here..."
          rows={6}
          className="code-block-textarea code-output-box"
        />
      </div>
    </div>
  );
}
