"use client";

import React, { useState, useRef, useEffect, useMemo, ChangeEvent } from "react";
import {
  UploadCloud,
  Download,
  AlertCircle,
  Trash2,
  Copy,
  Check,
  Braces,
} from "lucide-react";
import { saveAs } from "file-saver";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { Progress } from "@/components/arc/progress/progress";
import { Checkbox } from "@/components/arc/checkbox/checkbox";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";

type OutputMode = "structured" | "compact" | "detailed";
type IndentMode = "2" | "4" | "0";

interface ExtractedTextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontName: string;
  dir: string;
  hasEOL: boolean;
}

interface ExtractedPageData {
  pageNumber: number;
  width: number;
  height: number;
  rotation: number;
  rawLines: string[];
  items: ExtractedTextItem[];
  styles: Record<string, { fontFamily: string; ascent: number; descent: number; vertical: boolean }>;
}

interface ExtractedPdfDocument {
  fileName: string;
  fileSizeBytes: number;
  pageCount: number;
  metadata: Record<string, unknown> | null;
  pages: ExtractedPageData[];
}

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Reconstructs reading-order visual lines by clustering text items with close Y coordinates
 * and sorting left-to-right within each line.
 */
function buildVisualLines(items: ExtractedTextItem[]): string[] {
  if (items.length === 0) return [];

  const sorted = [...items].sort((a, b) => {
    const yDiff = a.y - b.y;
    const tolerance = Math.max(3, Math.min(a.height || 10, b.height || 10) * 0.45);
    if (Math.abs(yDiff) <= tolerance) {
      return a.x - b.x;
    }
    return yDiff;
  });

  const groups: ExtractedTextItem[][] = [];
  let currentGroup: ExtractedTextItem[] = [];
  let anchorY = sorted[0].y;

  for (const item of sorted) {
    const tolerance = Math.max(3, (item.height || 10) * 0.45);
    if (currentGroup.length === 0 || Math.abs(item.y - anchorY) <= tolerance) {
      currentGroup.push(item);
    } else {
      groups.push(currentGroup);
      currentGroup = [item];
      anchorY = item.y;
    }
  }
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups.map((lineItems) => {
    lineItems.sort((a, b) => a.x - b.x);
    let lineText = "";
    let prevEnd = 0;

    for (let idx = 0; idx < lineItems.length; idx++) {
      const part = lineItems[idx];
      if (!part.text) continue;

      if (idx > 0 && lineText.length > 0) {
        const gap = part.x - prevEnd;
        const needsSpace =
          gap > 2 &&
          !lineText.endsWith(" ") &&
          !part.text.startsWith(" ");
        if (needsSpace) {
          lineText += " ";
        }
      }

      lineText += part.text;
      prevEnd = part.x + part.width;
    }

    return lineText.trimEnd();
  });
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function PdfToJsonClient() {
  const [file, setFile] = useState<File | null>(null);
  const [parsedDoc, setParsedDoc] = useState<ExtractedPdfDocument | null>(null);
  const [outputMode, setOutputMode] = useState<OutputMode>("structured");
  const [indentMode, setIndentMode] = useState<IndentMode>("2");
  const [includeMetadata, setIncludeMetadata] = useState<boolean>(true);
  const [stripEmptyLines, setStripEmptyLines] = useState<boolean>(true);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractProgress, setExtractProgress] = useState<number>(0);
  const [progressText, setProgressText] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jobIdRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      jobIdRef.current += 1;
    };
  }, []);

  const extractPdfToJson = async (targetFile: File) => {
    const jobId = ++jobIdRef.current;
    setErrorMsg(null);
    setParsedDoc(null);
    setIsExtracting(true);
    setExtractProgress(5);
    setProgressText("Initializing PDF parser...");

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      const buffer = await targetFile.arrayBuffer();
      if (jobId !== jobIdRef.current) return;

      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
        cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
        cMapPacked: true,
      });

      const pdf = await loadingTask.promise;
      if (jobId !== jobIdRef.current) return;

      setProgressText("Reading document metadata...");
      let metadataObj: Record<string, unknown> | null = null;
      try {
        const meta = await pdf.getMetadata();
        if (meta?.info && typeof meta.info === "object") {
          const infoRecord = meta.info as Record<string, unknown>;
          const cleaned: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(infoRecord)) {
            if (v !== undefined && v !== null && v !== "") {
              cleaned[k] = v;
            }
          }
          metadataObj = Object.keys(cleaned).length > 0 ? cleaned : null;
        }
      } catch {
        metadataObj = null;
      }

      const pages: ExtractedPageData[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        if (jobId !== jobIdRef.current) return;
        setProgressText(`Extracting page ${i} of ${pdf.numPages}...`);

        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1 });
        const textContent = await page.getTextContent();
        if (jobId !== jobIdRef.current) return;

        const items: ExtractedTextItem[] = [];
        for (const rawItem of textContent.items) {
          if (!("str" in rawItem)) continue;
          const transform = Array.isArray(rawItem.transform) ? rawItem.transform : [1, 0, 0, 1, 0, 0];
          const x = roundCoord(Number(transform[4] ?? 0));
          const y = roundCoord(viewport.height - Number(transform[5] ?? 0));
          items.push({
            text: rawItem.str,
            x,
            y,
            width: roundCoord(rawItem.width ?? 0),
            height: roundCoord(rawItem.height ?? 0),
            fontName: rawItem.fontName ?? "",
            dir: rawItem.dir ?? "ltr",
            hasEOL: Boolean(rawItem.hasEOL),
          });
        }

        const rawLines = buildVisualLines(items);
        pages.push({
          pageNumber: i,
          width: roundCoord(viewport.width),
          height: roundCoord(viewport.height),
          rotation: page.rotate ?? 0,
          rawLines,
          items,
          styles: textContent.styles ?? {},
        });

        setExtractProgress(Math.round((i / pdf.numPages) * 100));
      }

      if (jobId !== jobIdRef.current) return;
      setParsedDoc({
        fileName: targetFile.name,
        fileSizeBytes: targetFile.size,
        pageCount: pdf.numPages,
        metadata: metadataObj,
        pages,
      });
      setProgressText("");
    } catch (err) {
      if (jobId !== jobIdRef.current) return;
      console.error(err);
      setErrorMsg(
        "Unable to parse PDF. Verify the file is not password-protected or corrupted."
      );
    } finally {
      if (jobId === jobIdRef.current) {
        setIsExtracting(false);
      }
    }
  };

  const handleFile = async (selected: File) => {
    if (
      selected.type !== "application/pdf" &&
      !selected.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMsg("Please upload a valid PDF document (.pdf).");
      return;
    }
    setFile(selected);
    await extractPdfToJson(selected);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleReset = () => {
    jobIdRef.current += 1;
    setFile(null);
    setParsedDoc(null);
    setExtractProgress(0);
    setProgressText("");
    setIsExtracting(false);
    setErrorMsg(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const { jsonString, totalWords, jsonBytes, totalLines } = useMemo(() => {
    if (!parsedDoc) {
      return { jsonString: "", totalWords: 0, jsonBytes: 0, totalLines: 0 };
    }

    let words = 0;

    const formattedPages = parsedDoc.pages.map((page) => {
      const filteredLines = stripEmptyLines
        ? page.rawLines.filter((line) => line.trim().length > 0)
        : page.rawLines;
      const pageText = filteredLines.join("\n");
      const pageWords = countWords(pageText);
      words += pageWords;

      if (outputMode === "compact") {
        return {
          pageNumber: page.pageNumber,
          text: pageText,
          lines: filteredLines,
        };
      }

      if (outputMode === "detailed") {
        return {
          pageNumber: page.pageNumber,
          width: page.width,
          height: page.height,
          rotation: page.rotation,
          text: pageText,
          lines: filteredLines,
          styles: page.styles,
          items: page.items,
        };
      }

      return {
        pageNumber: page.pageNumber,
        width: page.width,
        height: page.height,
        rotation: page.rotation,
        wordCount: pageWords,
        characterCount: pageText.length,
        text: pageText,
        lines: filteredLines,
      };
    });

    const payload: Record<string, unknown> =
      outputMode === "compact"
        ? {
            fileName: parsedDoc.fileName,
            pageCount: parsedDoc.pageCount,
            ...(includeMetadata && parsedDoc.metadata ? { metadata: parsedDoc.metadata } : {}),
            pages: formattedPages,
          }
        : {
            document: {
              fileName: parsedDoc.fileName,
              fileSizeBytes: parsedDoc.fileSizeBytes,
              pageCount: parsedDoc.pageCount,
              schema: outputMode,
            },
            ...(includeMetadata && parsedDoc.metadata ? { metadata: parsedDoc.metadata } : {}),
            pages: formattedPages,
          };

    const indent = Number(indentMode);
    const serialized = JSON.stringify(payload, null, indent);
    const bytes = new Blob([serialized]).size;
    const linesCount = serialized ? serialized.split("\n").length : 0;

    return {
      jsonString: serialized,
      totalWords: words,
      jsonBytes: bytes,
      totalLines: linesCount,
    };
  }, [parsedDoc, outputMode, indentMode, includeMetadata, stripEmptyLines]);

  const copyJson = async () => {
    if (!jsonString) return;
    await navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJson = () => {
    if (!jsonString || !file) return;
    const baseName = file.name.replace(/\.pdf$/i, "");
    const blob = new Blob([jsonString], { type: "application/json;charset=utf-8" });
    saveAs(blob, `${baseName}.json`);
  };

  return (
    <div className="tool-workspace">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        hidden
      />

      {errorMsg && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!file ? (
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
          <h3 className="dropzone-heading">
            Drop a PDF to convert to JSON
          </h3>
          <p className="dropzone-hint">
            Supports single and multi-page PDFs up to 150MB • 100% client-side extraction
          </p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Left Panel: Extracted JSON Output */}
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <h3>
                    {isExtracting ? "Parsing PDF…" : "JSON Output"}
                  </h3>
                  <Badge tone="info" size="sm" pill>
                    {parsedDoc ? `${parsedDoc.pageCount} pages` : "Loading"}
                  </Badge>
                </div>

                <div className="flex-align-gap-sm">
                  {!isExtracting && jsonString && (
                    <Button variant="ghost" size="sm" type="button" onClick={copyJson}>
                      {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                      <span>{copied ? "Copied!" : "Copy"}</span>
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" type="button" onClick={handleReset}>
                    <Trash2 size={14} className="notice-icon" /> Reset
                  </Button>
                </div>
              </div>

              {isExtracting ? (
                <div className="tool-preview-stage">
                  <div className="flex-col-gap">
                    <p className="font-semibold text-foreground">{progressText}</p>
                    <p className="text-secondary text-sm">
                      Extracting text blocks, coordinates, and metadata locally…
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative-box">
                  <textarea
                    value={jsonString}
                    readOnly
                    rows={22}
                    aria-label="Extracted PDF JSON output"
                    className="json-editor-textarea"
                  />
                  <div className="editor-char-counter">
                    <Badge tone="neutral" size="sm" pill>
                      {totalLines.toLocaleString()} lines • {formatByteSize(jsonBytes)}
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Extraction Settings & Download */}
          <div className="tool-sidebar-panel">
            {isExtracting && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Extraction Progress</h3>
                <Progress
                  value={extractProgress}
                  label={progressText || "Parsing PDF..."}
                  showValue
                />
              </div>
            )}

            <div className="sidebar-card">
              <div className="flex-row-between">
                <h3 className="sidebar-card-title">JSON Schema &amp; Format</h3>
                <Badge tone="neutral" size="sm" pill>
                  <Braces size={12} /> JSON
                </Badge>
              </div>

              <div className="flex-col-gap">
                <label className="form-label">Extraction Structure</label>
                <SegmentedControl
                  value={outputMode}
                  onValueChange={(val) => setOutputMode(val as OutputMode)}
                  fullWidth
                  options={[
                    { value: "structured", label: "Structured" },
                    { value: "compact", label: "Text Only" },
                    { value: "detailed", label: "Detailed" },
                  ]}
                />
              </div>

              <div className="flex-col-gap">
                <label className="form-label">Indentation</label>
                <SegmentedControl
                  value={indentMode}
                  onValueChange={(val) => setIndentMode(val as IndentMode)}
                  fullWidth
                  options={[
                    { value: "2", label: "2 Spaces" },
                    { value: "4", label: "4 Spaces" },
                    { value: "0", label: "Minified" },
                  ]}
                />
              </div>

              <div className="flex-col-gap">
                <Checkbox
                  label="Include document metadata"
                  description="Title, author, producer, and timestamps"
                  checked={includeMetadata}
                  onCheckedChange={(checked) => setIncludeMetadata(checked === true)}
                />
                <Checkbox
                  label="Strip empty lines"
                  description="Remove blank lines from extracted page text"
                  checked={stripEmptyLines}
                  onCheckedChange={(checked) => setStripEmptyLines(checked === true)}
                />
              </div>

              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">Source File</span>
                  <span className="metadata-value truncate-text">{file.name}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Pages</span>
                  <span className="metadata-value">{parsedDoc?.pageCount ?? "—"}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Extracted Words</span>
                  <span className="metadata-value">{totalWords.toLocaleString()}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Output Size</span>
                  <span className="metadata-value">{formatByteSize(jsonBytes)}</span>
                </div>
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Export JSON</h3>
              <div className="sidebar-actions-group">
                <Button
                  variant="primary"
                  size="lg"
                  type="button"
                  disabled={isExtracting || !jsonString}
                  onClick={downloadJson}
                >
                  <Download size={16} />
                  Download .json
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  type="button"
                  disabled={isExtracting || !jsonString}
                  onClick={copyJson}
                >
                  {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                  {copied ? "Copied to Clipboard" : "Copy JSON"}
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Open Another PDF
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
