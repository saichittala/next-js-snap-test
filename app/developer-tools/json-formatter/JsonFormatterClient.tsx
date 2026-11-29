"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Trash2, Code2, AlertTriangle, Sparkles, Minimize2 } from "lucide-react";

const SAMPLE_JSON = `{
  "platform": "SnapImg Developer Suite",
  "version": "2.4.0",
  "clientSide": true,
  "privacyPolicy": "zero-storage",
  "features": [
    {
      "name": "Image Optimization",
      "formats": ["PNG", "JPG", "WebP", "AVIF"],
      "enabled": true
    },
    {
      "name": "PDF Engine",
      "vectorPreserved": true,
      "maxFileSizeMB": 200
    }
  ],
  "stats": {
    "latencyMs": 0,
    "encrypted": false
  }
}`;

export default function JsonFormatterClient() {
  const [inputJson, setInputJson] = useState<string>(SAMPLE_JSON);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [validationStatus, setValidationStatus] = useState<{ isValid: boolean; message: string; line?: number } | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const formatJson = (indent: number) => {
    if (!inputJson.trim()) {
      setValidationStatus({ isValid: false, message: "Please paste or enter JSON content to format." });
      return;
    }
    try {
      const parsed = JSON.parse(inputJson);
      const formatted = JSON.stringify(parsed, null, indent);
      setInputJson(formatted);
      setValidationStatus({ isValid: true, message: `Valid JSON • Formatted with ${indent === 0 ? "minification" : `${indent} spaces`}` });
    } catch (err: unknown) {
      const error = err as Error;
      setValidationStatus({ isValid: false, message: error.message || "Invalid JSON syntax." });
    }
  };

  const minifyJson = () => {
    formatJson(0);
  };

  const validateJson = () => {
    if (!inputJson.trim()) {
      setValidationStatus({ isValid: false, message: "Please paste JSON to validate." });
      return;
    }
    try {
      JSON.parse(inputJson);
      setValidationStatus({ isValid: true, message: "Valid JSON syntax! No errors detected." });
    } catch (err: unknown) {
      const error = err as Error;
      setValidationStatus({ isValid: false, message: error.message || "Invalid JSON syntax." });
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inputJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJson = () => {
    const blob = new Blob([inputJson], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `formatted_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadSample = () => {
    setInputJson(SAMPLE_JSON);
    setValidationStatus({ isValid: true, message: "Sample JSON loaded." });
  };

  const clearEditor = () => {
    setInputJson("");
    setValidationStatus(null);
  };

  return (
    <div className="tool-client-card">
      {/* Top Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => formatJson(indentSize)}
            style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 1rem", fontSize: "0.875rem" }}
          >
            <Sparkles size={16} /> Beautify JSON
          </button>

          <button
            type="button"
            className="btn-outline-sm"
            onClick={minifyJson}
            style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            <Minimize2 size={15} /> Minify / Compact
          </button>

          <button
            type="button"
            className="btn-outline-sm"
            onClick={validateJson}
            style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            <Code2 size={15} /> Validate
          </button>

          <select
            value={indentSize}
            onChange={(e) => {
              const sz = Number(e.target.value);
              setIndentSize(sz);
              formatJson(sz);
            }}
            style={{ padding: "0.45rem 0.65rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontWeight: 600, background: "#fff" }}
          >
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button type="button" className="btn-ghost-sm" onClick={loadSample}>
            Sample Data
          </button>
          <button type="button" className="btn-ghost-sm" onClick={copyToClipboard}>
            {copied ? <Check size={15} color="#16a34a" /> : <Copy size={15} />}
            <span>{copied ? "Copied!" : "Copy"}</span>
          </button>
          <button type="button" className="btn-outline-sm" onClick={downloadJson}>
            <Download size={15} /> Save .json
          </button>
          <button type="button" className="btn-ghost-sm" onClick={clearEditor}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Validation status notification */}
      {validationStatus && (
        <div
          style={{
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            marginBottom: "1rem",
            fontSize: "0.875rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            background: validationStatus.isValid ? "#f0fdf4" : "#fef2f2",
            border: validationStatus.isValid ? "1px solid #bbf7d0" : "1px solid #fecaca",
            color: validationStatus.isValid ? "#166534" : "#b91c1c",
          }}
        >
          {validationStatus.isValid ? <Check size={18} /> : <AlertTriangle size={18} />}
          <span style={{ fontWeight: 600 }}>{validationStatus.message}</span>
        </div>
      )}

      {/* Code Editor Area */}
      <div style={{ position: "relative" }}>
        <textarea
          value={inputJson}
          onChange={(e) => {
            setInputJson(e.target.value);
            setValidationStatus(null);
          }}
          placeholder="Paste or write your raw JSON payload here..."
          rows={16}
          style={{
            width: "100%",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            padding: "1rem",
            borderRadius: "10px",
            border: "1px solid #cbd5e1",
            background: "#0f172a",
            color: "#f8fafc",
            resize: "vertical",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "12px",
            right: "16px",
            fontSize: "0.75rem",
            color: "#94a3b8",
            pointerEvents: "none",
          }}
        >
          {inputJson.length} characters • {inputJson.split("\n").length} lines
        </div>
      </div>
    </div>
  );
}
