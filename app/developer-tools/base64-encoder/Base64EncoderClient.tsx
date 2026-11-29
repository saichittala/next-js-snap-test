"use client";

import React, { useState, useRef, ChangeEvent } from "react";
import { Check, Copy, Download, Trash2, ArrowRightLeft, FileUp, AlertCircle } from "lucide-react";

export default function Base64EncoderClient() {
  const [activeTab, setActiveTab] = useState<"encode" | "decode" | "file">("encode");
  const [inputText, setInputText] = useState<string>("Hello, SnapImg Developer Suite! 🚀");
  const [outputText, setOutputText] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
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
      <div style={{ display: "flex", gap: "0.5rem", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => switchTab("encode")}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "6px",
            border: "none",
            fontWeight: 600,
            fontSize: "0.875rem",
            cursor: "pointer",
            background: activeTab === "encode" ? "#2563eb" : "#f1f5f9",
            color: activeTab === "encode" ? "#fff" : "#475569",
          }}
        >
          Encode Text to Base64
        </button>

        <button
          type="button"
          onClick={() => switchTab("decode")}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "6px",
            border: "none",
            fontWeight: 600,
            fontSize: "0.875rem",
            cursor: "pointer",
            background: activeTab === "decode" ? "#2563eb" : "#f1f5f9",
            color: activeTab === "decode" ? "#fff" : "#475569",
          }}
        >
          Decode Base64 to Text
        </button>

        <button
          type="button"
          onClick={() => switchTab("file")}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "6px",
            border: "none",
            fontWeight: 600,
            fontSize: "0.875rem",
            cursor: "pointer",
            background: activeTab === "file" ? "#2563eb" : "#f1f5f9",
            color: activeTab === "file" ? "#fff" : "#475569",
          }}
        >
          Encode File to Base64
        </button>
      </div>

      {errorMsg && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", padding: "0.75rem 1rem", borderRadius: "8px", color: "#dc2626", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem" }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {activeTab === "file" ? (
        <div style={{ marginBottom: "1.5rem" }}>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            style={{ display: "none" }}
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: "2.5rem 1.5rem",
              border: "2px dashed #cbd5e1",
              borderRadius: "10px",
              textAlign: "center",
              cursor: "pointer",
              background: "#f8fafc",
            }}
          >
            <FileUp size={36} color="#3b82f6" style={{ margin: "0 auto 0.75rem" }} />
            <h4 style={{ margin: "0 0 0.35rem", fontWeight: 700, color: "#1e293b" }}>
              {uploadedFileName ? `Selected: ${uploadedFileName}` : "Click to select any binary or text file"}
            </h4>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
              SSL certs, documents, audio clips, binaries, or archives up to 50MB.
            </p>
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
            <label style={{ fontWeight: 600, fontSize: "0.875rem", color: "#334155" }}>
              {activeTab === "encode" ? "Enter Plain Text to Encode:" : "Paste Base64 String to Decode:"}
            </label>
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => {
                setInputText("");
                setOutputText("");
                setErrorMsg(null);
              }}
            >
              <Trash2 size={14} /> Clear
            </button>
          </div>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={5}
            placeholder={activeTab === "encode" ? "Type or paste text..." : "Paste base64 string..."}
            style={{
              width: "100%",
              padding: "0.75rem",
              fontFamily: "monospace",
              fontSize: "0.875rem",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              resize: "vertical",
            }}
          />
          <div style={{ marginTop: "0.75rem", display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={handleProcess}
              style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
            >
              <ArrowRightLeft size={16} />
              {activeTab === "encode" ? "Encode to Base64" : "Decode to Plain Text"}
            </button>
          </div>
        </div>
      )}

      {/* Output card */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
          <span style={{ fontWeight: 600, fontSize: "0.875rem", color: "#334155" }}>
            Result Output:
          </span>
          {outputText && (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="button" className="btn-copy-chip" onClick={copyToClipboard}>
                {copied ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                <span>{copied ? "Copied!" : "Copy Result"}</span>
              </button>
              <button type="button" className="btn-outline-sm" onClick={downloadText}>
                <Download size={14} /> Save .txt
              </button>
            </div>
          )}
        </div>

        <textarea
          readOnly
          value={outputText}
          placeholder="Result will appear here..."
          rows={6}
          style={{
            width: "100%",
            fontFamily: "monospace",
            fontSize: "0.875rem",
            padding: "0.75rem",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            background: "#f8fafc",
            resize: "vertical",
          }}
        />
      </div>
    </div>
  );
}
