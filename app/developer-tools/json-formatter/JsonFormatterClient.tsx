"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Trash2, Code2, AlertTriangle, Sparkles, Minimize2 } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";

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
      <div className="pdf-control-bar">
        <div className="flex-align-gap-sm flex-wrap-gap">
          <Button
            variant="primary"
            size="sm"
            className="flex-align-center"
            onClick={() => formatJson(indentSize)}
          >
            <Sparkles size={16} /> Beautify JSON
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="flex-align-center"
            onClick={minifyJson}
          >
            <Minimize2 size={15} /> Minify / Compact
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="flex-align-center"
            onClick={validateJson}
          >
            <Code2 size={15} /> Validate
          </Button>

          <DropdownMenu
            label={`${indentSize} Spaces`}
            align="start"
            items={[
              {
                label: "2 Spaces",
                selected: indentSize === 2,
                onSelect: () => {
                  setIndentSize(2);
                  formatJson(2);
                },
              },
              {
                label: "4 Spaces",
                selected: indentSize === 4,
                onSelect: () => {
                  setIndentSize(4);
                  formatJson(4);
                },
              },
            ]}
          />
        </div>

        <div className="flex-align-gap-sm">
          <Button variant="ghost" size="sm" onClick={loadSample}>
            Sample Data
          </Button>
          <Button variant="ghost" size="sm" onClick={copyToClipboard}>
            {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
            <span>{copied ? "Copied!" : "Copy"}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={downloadJson}>
            <Download size={15} /> Save .json
          </Button>
          <Button variant="ghost" size="sm" onClick={clearEditor} title="Clear Editor">
            <Trash2 size={15} />
          </Button>
        </div>
      </div>

      {/* Validation status notification */}
      {validationStatus && (
        <div className={`notice-box ${validationStatus.isValid ? "notice-success" : "notice-danger"}`}>
          {validationStatus.isValid ? <Check size={18} /> : <AlertTriangle size={18} />}
          <span className="font-semibold">{validationStatus.message}</span>
        </div>
      )}

      {/* Code Editor Area */}
      <div className="relative-box">
        <textarea
          value={inputJson}
          onChange={(e) => {
            setInputJson(e.target.value);
            setValidationStatus(null);
          }}
          placeholder="Paste or write your raw JSON payload here..."
          rows={16}
          className="json-editor-textarea"
        />
        <div className="editor-char-counter">
          <Badge tone="neutral" size="sm" pill>
            {inputJson.length} characters • {inputJson.split("\n").length} lines
          </Badge>
        </div>
      </div>
    </div>
  );
}
