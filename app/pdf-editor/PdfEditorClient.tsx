"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Check,
  Download,
  RotateCw,
  Trash2,
  Plus,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Undo2,
  Redo2,
  FileText,
  Type,
  Bold,
  Italic,
  AlertCircle,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { saveAs } from "file-saver";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Dialog, DialogContent, DialogClose } from "@/components/arc/dialog/dialog";
import {
  detectFontProperties,
  DetectedFontInfo,
  AVAILABLE_FONTS,
  getPdfLibFont,
  hexToPdfRgb,
  isSyntheticFontName,
  loadGoogleFont,
  parseEmbeddedFontMetadata,
} from "./font-detector";
import { PDFDocument, rgb, degrees, StandardFonts, PDFFont } from "pdf-lib";

export type EditorTool =
  | "select"
  | "edit_text"
  | "add_text"
  | "draw"
  | "highlight"
  | "whiteout"
  | "shape"
  | "signature";

export type ShapeType = "rectangle" | "circle";

export interface ExtractedTextItem {
  id: string;
  text: string;
  originalText: string;
  x: number;
  y: number;
  width: number;
  height: number;
  baselineY: number;
  fontSize: number;
  ptFontSize: number;
  tx: number;
  ty: number;
  ptWidth: number;
  ptHeight: number;
  fontInfo: DetectedFontInfo;
  color: string;
  isEdited: boolean;
}

export interface AnnotationItem {
  id: string;
  page: number;
  type: "text" | "draw" | "highlight" | "whiteout" | "shape" | "signature" | "image";
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  isBold?: boolean;
  isItalic?: boolean;
  color?: string;
  points?: { x: number; y: number }[];
  shapeType?: ShapeType;
  imageData?: string;
  strokeWidth?: number;
}

interface EditableTextItemProps {
  item: ExtractedTextItem;
  zoom: number;
  viewportHeight: number;
  isEditing: boolean;
  isSelected: boolean;
  canEdit: boolean;
  onSelect: () => void;
  onStartEdit: () => void;
  onCommit: (newText: string) => void;
  onCancel: () => void;
  registerFlush?: (flushFn: (() => void) | null) => void;
}

interface InlineTextInputProps {
  initialText: string;
  inputWidth: number;
  inputHeight: number;
  fontSize: number;
  fontInfo: DetectedFontInfo;
  color: string;
  onWidthHintChange: (len: number) => void;
  onCommit: (newText: string) => void;
  onCancel: () => void;
  registerFlush?: (flushFn: (() => void) | null) => void;
}

function InlineTextInput({
  initialText,
  inputWidth,
  inputHeight,
  fontSize,
  fontInfo,
  color,
  onWidthHintChange,
  onCommit,
  onCancel,
  registerFlush,
}: InlineTextInputProps) {
  const [localText, setLocalText] = useState(initialText);
  const committedRef = useRef(false);
  const latestTextRef = useRef(initialText);
  const onCommitRef = useRef(onCommit);

  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  useEffect(() => {
    if (!registerFlush) return;
    const flush = () => {
      if (!committedRef.current) {
        committedRef.current = true;
        onCommitRef.current(latestTextRef.current);
      }
    };
    registerFlush(flush);
    return () => registerFlush(null);
  }, [registerFlush]);

  return (
    <input
      type="text"
      autoFocus
      value={localText}
      onChange={(e) => {
        const val = e.target.value;
        latestTextRef.current = val;
        setLocalText(val);
        onWidthHintChange(val.length);
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onBlur={() => {
        if (!committedRef.current) {
          committedRef.current = true;
          onCommit(latestTextRef.current);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          committedRef.current = true;
          onCommit(latestTextRef.current);
        }
        if (e.key === "Escape") {
          e.preventDefault();
          committedRef.current = true;
          latestTextRef.current = initialText;
          setLocalText(initialText);
          onCancel();
        }
      }}
      className="pdf-inline-text-input"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: `${inputWidth}px`,
        height: `${inputHeight}px`,
        fontSize: `${fontSize}px`,
        lineHeight: `${inputHeight}px`,
        fontFamily: fontInfo.cssFamily,
        fontWeight: fontInfo.isBold ? 700 : 400,
        fontStyle: fontInfo.isItalic ? "italic" : "normal",
        color: color || "#19191e",
        padding: "0 2px",
        margin: 0,
        background: "#ffffff",
        border: "1.5px solid var(--brand, #121212)",
        borderRadius: "3px",
        boxShadow: "0 0 0 3px rgba(18, 18, 18, 0.25)",
        boxSizing: "border-box",
        outline: "none",
        zIndex: 30,
      }}
    />
  );
}

function EditableTextItem({
  item,
  zoom,
  viewportHeight,
  isEditing,
  isSelected,
  canEdit,
  onSelect,
  onStartEdit,
  onCommit,
  onCancel,
  registerFlush,
}: EditableTextItemProps) {
  const [typingLen, setTypingLen] = useState(item.text.length);

  const fontSize = Math.round(item.ptFontSize * zoom);
  const baselineY = viewportHeight - item.ty * zoom;
  const x = Math.round(item.tx * zoom);
  const inputHeight = Math.round(fontSize * 1.35);
  const inputTop = Math.round(baselineY - fontSize * 1.05);

  const approxCharWidth = fontSize * 0.58;
  const originalMeasuredWidth = Math.round(item.ptWidth * zoom);
  const editedTextWidth = Math.max(
    originalMeasuredWidth,
    Math.round((item.text || "").length * approxCharWidth) + 6,
    16
  );
  const effectiveLen = isEditing ? Math.max(typingLen, item.text.length) : item.text.length;
  const inputWidth = Math.max(
    Math.round(effectiveLen * approxCharWidth) + 18,
    editedTextWidth,
    originalMeasuredWidth + 8,
    36
  );

  return (
    <div
      className={`pdf-text-extract-box ${item.isEdited ? "is-edited" : ""} ${canEdit ? "is-hoverable" : ""
        } ${isSelected ? "is-selected" : ""}`}
      style={{
        left: x,
        top: inputTop,
        width: item.isEdited ? "auto" : undefined,
        minWidth: item.isEdited ? editedTextWidth : Math.max(originalMeasuredWidth, 24),
        height: inputHeight,
        fontSize: `${fontSize}px`,
        lineHeight: `${inputHeight}px`,
        fontFamily: item.fontInfo.cssFamily,
        fontWeight: item.fontInfo.isBold ? 700 : 400,
        fontStyle: item.fontInfo.isItalic ? "italic" : "normal",
        color: item.color || "#19191e",
        pointerEvents: canEdit || item.isEdited ? "auto" : "none",
        outline: isSelected ? "1.5px solid var(--brand, #121212)" : undefined,
      }}
      onMouseDown={(e) => {
        if (!canEdit) return;
        e.stopPropagation();
      }}
      onClick={(e) => {
        if (!canEdit) return;
        e.stopPropagation();
        setTypingLen(item.text.length);
        onSelect();
        onStartEdit();
      }}
    >
      {isEditing ? (
        <InlineTextInput
          key={`${item.id}_edit`}
          initialText={item.text}
          inputWidth={inputWidth}
          inputHeight={inputHeight}
          fontSize={fontSize}
          fontInfo={item.fontInfo}
          color={item.color || "#19191e"}
          onWidthHintChange={setTypingLen}
          onCommit={onCommit}
          onCancel={onCancel}
          registerFlush={registerFlush}
        />
      ) : item.isEdited ? (
        <span
          className="pdf-text-display-span"
          style={{
            display: "inline-block",
            minWidth: "100%",
            height: `${inputHeight}px`,
            lineHeight: `${inputHeight}px`,
            padding: "0 2px",
            background: "#ffffff",
            borderRadius: "2px",
            userSelect: "none",
            color: item.color || "#19191e",
            fontFamily: item.fontInfo.cssFamily,
            fontWeight: item.fontInfo.isBold ? 700 : 400,
            fontStyle: item.fontInfo.isItalic ? "italic" : "normal",
            whiteSpace: "pre",
            boxSizing: "border-box",
          }}
        >
          {item.text}
        </span>
      ) : (
        <span className="pdf-text-span">
          {item.text}
        </span>
      )}
    </div>
  );
}

function isNumberOrAmount(s: string): boolean {
  if (!s) return false;
  const t = s.trim();
  // Matches "1", "18,635.60", "₹18,635.60", "$50.00", "9%", "10.5", "3,354.40", "22,990.00", etc.
  return /^[$€£¥₹Rs\.]*\s*[\d,]+(\.\d+)?%?$/i.test(t);
}

function isCurrencySymbol(s: string): boolean {
  if (!s) return false;
  const t = s.trim();
  return /^[$€£¥₹]|^(Rs\.?)$/i.test(t);
}

/**
 * Robust line and phrase clustering algorithm.
 * Groups fragments on the same baseline into unified words/phrases
 * while strictly respecting table columns, tabs, numbers, and layout boundaries.
 */
function clusterAndMergeTextItems(
  rawItems: {
    str: string;
    tx: number;
    ty: number;
    ptWidth: number;
    ptHeight: number;
    ptFontSize: number;
    fontInfo: DetectedFontInfo;
  }[],
  viewportHeight: number,
  zoom: number,
  currentPage: number
): ExtractedTextItem[] {
  if (rawItems.length === 0) return [];

  // Sort items top-to-bottom, then left-to-right
  const sorted = [...rawItems].sort((a, b) => {
    if (Math.abs(b.ty - a.ty) > 2.5) {
      return b.ty - a.ty;
    }
    return a.tx - b.tx;
  });

  // Group into lines using strict baseline matching
  const lines: { baseTy: number; items: typeof rawItems }[] = [];

  for (const it of sorted) {
    const tolerance = Math.max(1.8, Math.min(3.2, it.ptFontSize * 0.25));
    let matchedLine = lines.find((l) => {
      const lineAvgY = l.items.reduce((acc, cur) => acc + cur.ty, 0) / l.items.length;
      return Math.abs(lineAvgY - it.ty) <= tolerance;
    });

    if (!matchedLine) {
      matchedLine = { baseTy: it.ty, items: [] };
      lines.push(matchedLine);
    }
    matchedLine.items.push(it);
  }

  // Sort lines from top to bottom
  lines.sort((a, b) => b.baseTy - a.baseTy);

  const finalClusters: typeof rawItems[] = [];

  for (const line of lines) {
    // Sort items left-to-right within line
    line.items.sort((a, b) => a.tx - b.tx);

    let currentCluster: typeof rawItems = [line.items[0]];

    for (let i = 1; i < line.items.length; i++) {
      const prev = currentCluster[currentCluster.length - 1];
      const curr = line.items[i];
      const prevEndX = prev.tx + prev.ptWidth;
      const gap = curr.tx - prevEndX;

      const prevTrim = prev.str.trim();
      const currTrim = curr.str.trim();

      let shouldMerge = false;

      // Only consider merging if items are sequentially arranged with no backwards overlap
      if (gap >= -4) {
        const sameFont =
          prev.fontInfo.family === curr.fontInfo.family &&
          prev.fontInfo.isBold === curr.fontInfo.isBold &&
          Math.abs(prev.ptFontSize - curr.ptFontSize) <= 1.5;

        const prevIsCurrency = isCurrencySymbol(prevTrim);
        const currIsCurrency = isCurrencySymbol(currTrim);
        const prevIsNum = isNumberOrAmount(prevTrim);
        const currIsNum = isNumberOrAmount(currTrim);

        if (prevIsCurrency && currIsNum) {
          // Currency symbol immediately before an amount (e.g. "₹" + "18,635.60" -> "₹18,635.60")
          shouldMerge = gap <= Math.max(3.5, curr.ptFontSize * 0.35);
        } else if (prevIsNum && currIsNum) {
          // Two separate numbers/amounts (e.g. Unit Price and Qty, or Tax Amount and Total Amount)
          // Table columns! NEVER merge across columns!
          // Only merge if kerning split inside the exact same number without a space
          shouldMerge = gap <= 0.8;
        } else if (prevIsNum && currIsCurrency) {
          // Number followed by a new currency symbol (e.g. "1" followed by "₹") -> NEVER merge!
          shouldMerge = false;
        } else if (
          (prevIsNum && /^[A-Z]{2,}/.test(currTrim)) ||
          (/^[A-Z]{2,}/.test(prevTrim) && currIsNum)
        ) {
          // Boundary between number and table header/type (e.g. "9%" and "CGST", or "CGST" and "1,677.20")
          shouldMerge = false;
        } else if (prevTrim.endsWith(":") || currTrim.startsWith(":")) {
          // Form field boundary (e.g. "Order Number:" and "402-...")
          shouldMerge = false;
        } else if (sameFont) {
          // Words in flowing sentence or phrase: gap must not exceed normal single word space (~0.36 * fontSize)
          const maxWordGap = Math.max(2.0, Math.min(4.2, curr.ptFontSize * 0.36));
          shouldMerge = gap <= maxWordGap;
        }
      }

      if (shouldMerge) {
        currentCluster.push(curr);
      } else {
        finalClusters.push(currentCluster);
        currentCluster = [curr];
      }
    }

    if (currentCluster.length > 0) {
      finalClusters.push(currentCluster);
    }
  }

  return finalClusters.map((cluster, idx) => {
    const first = cluster[0];
    const last = cluster[cluster.length - 1];

    let mergedStr = "";
    for (let cIdx = 0; cIdx < cluster.length; cIdx++) {
      const item = cluster[cIdx];
      if (cIdx === 0) {
        mergedStr += item.str;
      } else {
        const prevItem = cluster[cIdx - 1];
        const gap = item.tx - (prevItem.tx + prevItem.ptWidth);
        const needsSpace =
          gap > Math.max(1.5, item.ptFontSize * 0.18) &&
          !prevItem.str.endsWith(" ") &&
          !item.str.startsWith(" ") &&
          !prevItem.str.endsWith("₹") &&
          !prevItem.str.endsWith("$") &&
          !prevItem.str.endsWith("€") &&
          !prevItem.str.endsWith("£") &&
          !item.str.startsWith(",") &&
          !item.str.startsWith(".") &&
          !prevItem.str.endsWith("/") &&
          !item.str.startsWith("/") &&
          !prevItem.str.endsWith(":") &&
          !item.str.startsWith(":") &&
          !prevItem.str.endsWith(".") &&
          !prevItem.str.endsWith("-") &&
          !item.str.startsWith("-") &&
          !prevItem.str.endsWith("@") &&
          !item.str.startsWith("@") &&
          !prevItem.str.endsWith("|") &&
          !item.str.startsWith("|") &&
          !prevItem.str.endsWith("_") &&
          !item.str.startsWith("_");
        if (needsSpace) {
          mergedStr += " ";
        }
        mergedStr += item.str;
      }
    }

    const tx = first.tx;
    const ty = first.ty;
    const ptWidth = Math.max(last.tx + last.ptWidth - first.tx, first.ptWidth);
    const ptHeight = Math.max(...cluster.map((c) => c.ptHeight));
    const ptFontSize = first.ptFontSize;
    const fontSize = Math.round(ptFontSize * zoom);

    const x = Math.round(tx * zoom);
    const baselineY = viewportHeight - ty * zoom;
    const width = Math.max(Math.round(ptWidth * zoom), 16);
    const height = Math.max(Math.round(ptHeight * zoom), 14);
    const y = baselineY - height * 0.82;

    return {
      id: `text_${currentPage}_${idx}`,
      text: mergedStr,
      originalText: mergedStr,
      x,
      y,
      baselineY,
      width,
      height,
      tx,
      ty,
      ptWidth,
      ptHeight,
      fontSize,
      ptFontSize,
      fontInfo: first.fontInfo,
      color: "#19191e",
      isEdited: false,
    };
  });
}

interface HistorySnapshot {
  extractedTexts: Record<number, ExtractedTextItem[]>;
  annotations: AnnotationItem[];
}

type ToastTone = "loading" | "success" | "error" | "info";

interface ToastMessage {
  id: string;
  tone: ToastTone;
  message: string;
}

export default function PdfEditorClient() {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [docName, setDocName] = useState<string>("document.pdf");
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1.25);
  const [activeTool, setActiveTool] = useState<EditorTool>("edit_text");
  const [selectedShape, setSelectedShape] = useState<ShapeType>("rectangle");
  const [strokeColor, setStrokeColor] = useState<string>("#19191e");
  const [strokeWidth, setStrokeWidth] = useState<number>(2);

  const [pageRotations, setPageRotations] = useState<Record<number, number>>({});
  const [extractedTexts, setExtractedTexts] = useState<Record<number, ExtractedTextItem[]>>({});
  const [pageThumbnails, setPageThumbnails] = useState<Record<number, string>>({});
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "info", durationMs = 3500): string => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, message }]);
      if (tone !== "loading" && durationMs > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, durationMs);
      }
      return id;
    },
    []
  );

  const updateToast = useCallback(
    (id: string, message: string, tone: ToastTone, durationMs = 3200) => {
      setToasts((prev) => {
        const exists = prev.some((t) => t.id === id);
        if (!exists) return [...prev.slice(-3), { id, tone, message }];
        return prev.map((t) => (t.id === id ? { ...t, tone, message } : t));
      });
      if (tone !== "loading" && durationMs > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, durationMs);
      }
    },
    []
  );

  // Refs for stable callbacks
  const extractedTextsRef = useRef(extractedTexts);
  useEffect(() => {
    extractedTextsRef.current = extractedTexts;
  }, [extractedTexts]);

  const annotationsRef = useRef(annotations);
  useEffect(() => {
    annotationsRef.current = annotations;
  }, [annotations]);

  const pageThumbnailsRef = useRef(pageThumbnails);
  useEffect(() => {
    pageThumbnailsRef.current = pageThumbnails;
  }, [pageThumbnails]);

  const activeEditFlushRef = useRef<(() => void) | null>(null);
  const registerActiveEditFlush = useCallback((flushFn: (() => void) | null) => {
    activeEditFlushRef.current = flushFn;
  }, []);

  // Selection & Typography Toolbar State
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [activeEditingId, setActiveEditingId] = useState<string | null>(null);
  const [toolbarFontFamily, setToolbarFontFamily] = useState<string>("Helvetica");
  const [toolbarFontSize, setToolbarFontSize] = useState<number>(12);
  const [toolbarBold, setToolbarBold] = useState<boolean>(false);
  const [toolbarItalic, setToolbarItalic] = useState<boolean>(false);
  const [toolbarColor, setToolbarColor] = useState<string>("#19191e");
  const [detectedBadgeText, setDetectedBadgeText] = useState<string | null>(null);

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);

  // Signature Modal
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureMode, setSignatureMode] = useState<"draw" | "type">("type");
  const [typedSignature, setTypedSignature] = useState("Alex Morgan");
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isSigDrawing, setIsSigDrawing] = useState(false);

  // Canvas refs
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const renderTaskRef = useRef<{ cancel: () => void; promise: Promise<unknown> } | null>(null);
  const pdfDocRef = useRef<unknown>(null);
  const lastLoadedBytesRef = useRef<Uint8Array | null>(null);

  const [pageViewport, setPageViewport] = useState<{ width: number; height: number }>({
    width: 612,
    height: 792,
  });

  // Annotation dragging state
  const [draggingAnnoId, setDraggingAnnoId] = useState<string | null>(null);
  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  // Synchronously whiteout canvas text region directly on the canvas without re-rendering PDF.js
  const whiteoutCanvasItem = useCallback(
    (item: ExtractedTextItem) => {
      const canvas = pdfCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 2;
      ctx.save();
      if (dpr !== 1) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const itemX = item.tx * zoom;
      const itemBaselineY = pageViewport.height - item.ty * zoom;
      const itemWidth = Math.max(item.ptWidth * zoom, 16);
      const itemFontSize = Math.round(item.ptFontSize * zoom);

      const clearLeft = Math.max(0, itemX - 2);
      const clearTop = itemBaselineY - itemFontSize * 1.05;
      const clearWidth = Math.max(itemWidth + 3, (item.originalText || "").length * (itemFontSize * 0.58) + 3);
      const clearHeight = itemFontSize * 1.32;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(clearLeft, clearTop, clearWidth, clearHeight);
      ctx.restore();
    },
    [zoom, pageViewport.height]
  );

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const createSamplePdf = useCallback(async () => {
    setIsProcessing(true);
    try {
      const doc = await PDFDocument.create();
      const helvBold = await doc.embedFont(StandardFonts.HelveticaBold);
      const helv = await doc.embedFont(StandardFonts.Helvetica);
      const times = await doc.embedFont(StandardFonts.TimesRoman);
      const timesBold = await doc.embedFont(StandardFonts.TimesRomanBold);

      const p1 = doc.addPage([595.28, 841.89]); // A4
      p1.drawText("SERVICE AGREEMENT & INVOICE", {
        x: 50,
        y: 770,
        size: 20,
        font: helvBold,
        color: rgb(0.12, 0.12, 0.15),
      });

      p1.drawText("Invoice Number: INV-2026-0849", {
        x: 50,
        y: 730,
        size: 11,
        font: helv,
        color: rgb(0.3, 0.3, 0.35),
      });

      p1.drawText("Prepared For: Acme Global Studios Inc.", {
        x: 50,
        y: 700,
        size: 13,
        font: timesBold,
        color: rgb(0.1, 0.1, 0.1),
      });

      p1.drawText(
        "This agreement confirms the delivery of high-resolution digital media optimization, background extraction, and neural image synthesis for production deployment.",
        {
          x: 50,
          y: 660,
          size: 11,
          font: times,
          color: rgb(0.2, 0.2, 0.2),
          maxWidth: 495,
          lineHeight: 16,
        }
      );

      p1.drawText("Itemized Deliverables & Pricing:", {
        x: 50,
        y: 590,
        size: 13,
        font: helvBold,
        color: rgb(0.15, 0.15, 0.2),
      });

      p1.drawText("1. Precision Alpha Matting Pipeline - $1,250.00", {
        x: 60,
        y: 560,
        size: 11,
        font: helv,
        color: rgb(0.2, 0.2, 0.2),
      });

      p1.drawText("2. Ultra-HD 4K Super-Resolution Engine - $1,750.00", {
        x: 60,
        y: 535,
        size: 11,
        font: helv,
        color: rgb(0.2, 0.2, 0.2),
      });

      p1.drawText("3. Full-Spectrum PDF Vector & Typography Engine - $950.00", {
        x: 60,
        y: 510,
        size: 11,
        font: helv,
        color: rgb(0.2, 0.2, 0.2),
      });

      p1.drawText("TOTAL AMOUNT DUE: $3,950.00", {
        x: 50,
        y: 460,
        size: 14,
        font: helvBold,
        color: rgb(0.2, 0.3, 0.9),
      });

      p1.drawText("Authorized Signature: _______________________", {
        x: 50,
        y: 380,
        size: 12,
        font: timesBold,
        color: rgb(0.2, 0.2, 0.2),
      });

      p1.drawText("Date: November 27, 2026", {
        x: 50,
        y: 340,
        size: 11,
        font: times,
        color: rgb(0.3, 0.3, 0.3),
      });

      const bytes = await doc.save();
      setPdfBytes(bytes);
      setDocName("Sample_Invoice_INV-2026.pdf");
      setTotalPages(1);
    } catch (e) {
      console.error("Failed to create sample PDF:", e);
      showToast("Failed to initialize sample PDF", "error", 4500);
    } finally {
      setIsProcessing(false);
    }
  }, [showToast]);

  // Initialize sample document on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      void createSamplePdf();
    }, 0);
    return () => clearTimeout(timer);
  }, [createSamplePdf]);

  /**
   * Generates miniature preview images for all pages in the PDF document
   */
  const generateThumbnails = useCallback(async (pdf: unknown) => {
    try {
      const pdfDoc = pdf as { numPages: number; getPage: (n: number) => Promise<{ getViewport: (opt: { scale: number }) => { width: number; height: number }; render: (opt: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<unknown> } }> };
      const thumbs: Record<number, string> = {};
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 0.22 });
        const thumbCanvas = document.createElement("canvas");
        thumbCanvas.width = viewport.width;
        thumbCanvas.height = viewport.height;
        const ctx = thumbCanvas.getContext("2d");
        if (ctx) {
          await page.render({ canvasContext: ctx, viewport }).promise;
          thumbs[i] = thumbCanvas.toDataURL("image/jpeg", 0.75);
        }
      }
      setPageThumbnails(thumbs);
    } catch (err) {
      console.warn("Thumbnail generation notice:", err);
    }
  }, []);

  /**
   * Renders the current page onto an offscreen canvas and swaps it to the visible canvas in a single frame.
   * Completely eliminates flicker, shaking, and double-layer ghosting.
   */
  const renderCurrentPage = useCallback(async () => {
    if (!pdfBytes) return;
    let slowToastId: string | null = null;
    const slowTimer = setTimeout(() => {
      slowToastId = showToast("Processing PDF & detecting fonts...", "loading", 0);
    }, 400);

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (typeof window !== "undefined") {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      }

      // Reuse cached PDF document or safely load with an isolated ArrayBuffer copy to prevent detachment
      let pdf = pdfDocRef.current as {
        numPages: number;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getPage: (n: number) => Promise<any>;
      } | null;
      if (!pdf || lastLoadedBytesRef.current !== pdfBytes) {
        const safeBuffer = pdfBytes.slice().buffer;
        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(safeBuffer),
          standardFontDataUrl: "https://unpkg.com/pdfjs-dist@6.5.438/standard_fonts/",
          cMapUrl: "https://unpkg.com/pdfjs-dist@6.5.438/cmaps/",
          cMapPacked: true,
          fontExtraProperties: true,
        });
        pdf = await loadingTask.promise;
        pdfDocRef.current = pdf;
        lastLoadedBytesRef.current = pdfBytes;
      }

      setTotalPages(pdf.numPages);

      // Generate thumbnails if not already generated
      if (Object.keys(pageThumbnailsRef.current).length === 0) {
        generateThumbnails(pdf);
      }

      const page = await pdf.getPage(currentPage);
      const rotation = pageRotations[currentPage] || 0;
      const viewport = page.getViewport({ scale: zoom, rotation });
      setPageViewport({ width: viewport.width, height: viewport.height });

      const visibleCanvas = pdfCanvasRef.current;
      if (visibleCanvas) {
        const dpr = window.devicePixelRatio || 2;
        visibleCanvas.width = Math.floor(viewport.width * dpr);
        visibleCanvas.height = Math.floor(viewport.height * dpr);
        visibleCanvas.style.width = `${viewport.width}px`;
        visibleCanvas.style.height = `${viewport.height}px`;

        // Offscreen double-buffer canvas
        const offscreenCanvas = document.createElement("canvas");
        offscreenCanvas.width = Math.floor(viewport.width * dpr);
        offscreenCanvas.height = Math.floor(viewport.height * dpr);
        const offCtx = offscreenCanvas.getContext("2d");

        if (offCtx) {
          // Pre-fill solid white background to eliminate any transparency ghosting
          offCtx.fillStyle = "#ffffff";
          offCtx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);

          if (renderTaskRef.current) {
            try {
              renderTaskRef.current.cancel();
            } catch {
              // Ignore cancellation
            }
          }

          // PDF.js high-DPI rendering using official transform parameter
          const transform = dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null;
          const renderTask = page.render({ canvasContext: offCtx, viewport, transform });
          renderTaskRef.current = renderTask;
          try {
            await renderTask.promise;
          } catch (renderErr: unknown) {
            const errObj = renderErr as { name?: string };
            if (errObj?.name === "RenderingCancelledException") return;
            throw renderErr;
          }

          // Apply DPR transform explicitly so all CSS pixel coordinates align 100% with the rendered PDF
          offCtx.save();
          if (dpr !== 1) {
            offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }

          const currentTexts = extractedTextsRef.current[currentPage] || [];
          const itemsToProcess = currentTexts.filter(
            (t) => t.isEdited || t.id === activeEditingId
          );
          if (itemsToProcess.length > 0) {
            itemsToProcess.forEach((item) => {
              const itemX = item.tx * zoom;
              const itemBaselineY = viewport.height - item.ty * zoom;
              const itemWidth = Math.max(item.ptWidth * zoom, 16);
              const itemFontSize = Math.round(item.ptFontSize * zoom);

              const clearLeft = Math.max(0, itemX - 2);
              const clearTop = itemBaselineY - itemFontSize * 1.05;
              const clearWidth = Math.max(itemWidth + 3, (item.originalText || "").length * (itemFontSize * 0.58) + 3);
              const clearHeight = itemFontSize * 1.32;

              // Whiteout original canvas text cleanly in CSS coordinates
              offCtx.fillStyle = "#ffffff";
              offCtx.fillRect(clearLeft, clearTop, clearWidth, clearHeight);
            });
          }
          offCtx.restore();

          // Single-frame blit onto visible canvas
          const visibleCtx = visibleCanvas.getContext("2d");
          if (visibleCtx) {
            visibleCtx.clearRect(0, 0, visibleCanvas.width, visibleCanvas.height);
            visibleCtx.drawImage(offscreenCanvas, 0, 0);
          }
        }
      }

      // Extract text content & detect exact fonts with line clustering (check ref to avoid stale closures)
      if (!extractedTextsRef.current[currentPage]) {
        await page.getOperatorList();
        const textContent = await page.getTextContent();
        const rawItems: {
          str: string;
          tx: number;
          ty: number;
          ptWidth: number;
          ptHeight: number;
          ptFontSize: number;
          fontInfo: DetectedFontInfo;
        }[] = [];

        const fontMetaCache = new Map<
          string,
          ReturnType<typeof parseEmbeddedFontMetadata>
        >();

        textContent.items.forEach((rawItem: unknown) => {
          const item = rawItem as {
            str?: string;
            transform?: number[];
            fontName?: string;
            width?: number;
            height?: number;
          };
          if (!item.str || typeof item.str !== "string" || item.str.trim() === "") return;
          const [scaleX, skewY, , scaleY, tx, ty] = item.transform || [1, 0, 0, 1, 0, 0];
          const ptFontSize = Number(
            Math.hypot(scaleY || scaleX || 12, skewY || 0).toFixed(2)
          );

          let rawFontCandidate = "";
          let loadedFontName = "";
          let isBold = false;
          let isItalic = false;
          let isSerif = false;
          let isMonospace = false;

          if (page.commonObjs && page.commonObjs.has(item.fontName)) {
            const fontObj = page.commonObjs.get(item.fontName);
            if (fontObj) {
              loadedFontName = fontObj.loadedName || "";
              rawFontCandidate =
                fontObj.name || fontObj.fallbackName || fontObj.loadedName || "";
              isBold = !!fontObj.bold || !!fontObj.black;
              isItalic = !!fontObj.italic;
              isSerif =
                !!fontObj.isSerifFont ||
                !!fontObj.serif ||
                fontObj.fallbackName === "serif";
              isMonospace =
                !!fontObj.isMonospace ||
                !!fontObj.monospace ||
                fontObj.fallbackName === "monospace";

              const cacheKey = item.fontName || loadedFontName;
              let embeddedMeta = fontMetaCache.get(cacheKey);
              if (embeddedMeta === undefined) {
                embeddedMeta = parseEmbeddedFontMetadata(fontObj.data);
                fontMetaCache.set(cacheKey, embeddedMeta);
              }
              if (embeddedMeta) {
                if (embeddedMeta.isBold) isBold = true;
                if (embeddedMeta.isItalic) isItalic = true;
                const metaCandidate =
                  embeddedMeta.postScriptName ||
                  embeddedMeta.fullName ||
                  embeddedMeta.familyName;
                if (
                  metaCandidate &&
                  (!rawFontCandidate ||
                    isSyntheticFontName(rawFontCandidate) ||
                    rawFontCandidate === "sans-serif" ||
                    rawFontCandidate === "serif" ||
                    rawFontCandidate === "monospace")
                ) {
                  rawFontCandidate = metaCandidate;
                }
              }
            }
          }

          const stylesDict = textContent.styles as
            | Record<string, { fontFamily?: string }>
            | undefined;
          const style = stylesDict?.[item.fontName || ""];
          if (
            style?.fontFamily &&
            (!rawFontCandidate || isSyntheticFontName(rawFontCandidate))
          ) {
            rawFontCandidate = style.fontFamily;
          }

          const fontInfo = detectFontProperties(
            rawFontCandidate,
            isBold,
            isItalic,
            isSerif,
            isMonospace,
            loadedFontName
          );

          const ptWidth = item.width || 20;
          const ptHeight = (item.height as number) || ptFontSize;

          rawItems.push({
            str: item.str,
            tx,
            ty,
            ptWidth,
            ptHeight,
            ptFontSize,
            fontInfo,
          });
        });

        // Cluster fragmented runs into unified cohesive text lines
        const mergedItems = clusterAndMergeTextItems(
          rawItems,
          viewport.height,
          zoom,
          currentPage
        );
        setExtractedTexts((prev) => {
          const next = { ...prev, [currentPage]: mergedItems };
          extractedTextsRef.current = next;
          return next;
        });

        // Dynamically load any detected Google Fonts
        mergedItems.forEach((m) => {
          if (m.fontInfo.source === "google") {
            loadGoogleFont(m.fontInfo.family);
          }
        });
      }

      if (slowToastId) {
        updateToast(slowToastId, "Document ready", "success", 1800);
      }
    } catch (err: unknown) {
      const errObj = err as { name?: string };
      if (errObj?.name === "RenderingCancelledException") return;
      console.error("PDF Render Error:", err);
      const msg =
        "Failed to render PDF page: " +
        (err instanceof Error ? err.message : String(err));
      setEditorError(msg);
      if (slowToastId) {
        updateToast(slowToastId, msg, "error", 5000);
      } else {
        showToast(msg, "error", 5000);
      }
    } finally {
      clearTimeout(slowTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pdfBytes,
    currentPage,
    zoom,
    pageRotations,
    generateThumbnails,
    showToast,
    updateToast,
  ]);

  useEffect(() => {
    renderCurrentPage();
  }, [renderCurrentPage]);

  // Handle file uploads
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      const msg = "Please upload a valid PDF document.";
      setEditorError(msg);
      showToast(msg, "error", 4500);
      return;
    }
    setEditorError(null);
    setDocName(file.name);
    setIsProcessing(true);
    let slowToastId: string | null = null;
    const slowTimer = setTimeout(() => {
      slowToastId = showToast(`Loading "${file.name}"...`, "loading", 0);
    }, 350);

    try {
      const buffer = await file.arrayBuffer();
      pdfDocRef.current = null;
      lastLoadedBytesRef.current = null;
      extractedTextsRef.current = {};
      annotationsRef.current = [];
      pageThumbnailsRef.current = {};
      setPdfBytes(new Uint8Array(buffer));
      setCurrentPage(1);
      setExtractedTexts({});
      setPageThumbnails({});
      setAnnotations([]);
      setPageRotations({});
      setSelectedTextId(null);
      setActiveEditingId(null);
      if (slowToastId) {
        updateToast(slowToastId, `Loaded "${file.name}"`, "success", 2500);
      } else {
        showToast(`Loaded "${file.name}"`, "success", 2200);
      }
    } catch (err) {
      console.error("Error reading PDF:", err);
      const msg = "Failed to load PDF file. It may be encrypted or corrupted.";
      setEditorError(msg);
      if (slowToastId) {
        updateToast(slowToastId, msg, "error", 5000);
      } else {
        showToast(msg, "error", 5000);
      }
    } finally {
      clearTimeout(slowTimer);
      setIsProcessing(false);
      e.target.value = "";
    }
  };

  // Undo / Redo
  const saveStateForUndo = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-30),
      {
        extractedTexts: JSON.parse(JSON.stringify(extractedTextsRef.current)),
        annotations: JSON.parse(JSON.stringify(annotationsRef.current)),
      },
    ]);
    setRedoStack([]);
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((prevUndo) => {
      if (prevUndo.length === 0) return prevUndo;
      const previous = prevUndo[prevUndo.length - 1];
      const newUndo = prevUndo.slice(0, prevUndo.length - 1);

      setRedoStack((prevRedo) => [
        ...prevRedo,
        {
          extractedTexts: JSON.parse(JSON.stringify(extractedTextsRef.current)),
          annotations: JSON.parse(JSON.stringify(annotationsRef.current)),
        },
      ]);

      annotationsRef.current = previous.annotations;
      extractedTextsRef.current = previous.extractedTexts;
      setAnnotations(previous.annotations);
      setExtractedTexts(previous.extractedTexts);
      return newUndo;
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((prevRedo) => {
      if (prevRedo.length === 0) return prevRedo;
      const next = prevRedo[prevRedo.length - 1];
      const newRedo = prevRedo.slice(0, prevRedo.length - 1);

      setUndoStack((prevUndo) => [
        ...prevUndo,
        {
          extractedTexts: JSON.parse(JSON.stringify(extractedTextsRef.current)),
          annotations: JSON.parse(JSON.stringify(annotationsRef.current)),
        },
      ]);

      annotationsRef.current = next.annotations;
      extractedTextsRef.current = next.extractedTexts;
      setAnnotations(next.annotations);
      setExtractedTexts(next.extractedTexts);
      return newRedo;
    });
  }, []);

  // Page rotations & actions
  const rotateCurrentPage = () => {
    setPageRotations((prev) => {
      const current = prev[currentPage] || 0;
      return { ...prev, [currentPage]: (current + 90) % 360 };
    });
  };

  const addBlankPage = async () => {
    if (!pdfBytes) return;
    try {
      const doc = await PDFDocument.load(pdfBytes.slice(0), { ignoreEncryption: true });
      doc.addPage([595.28, 841.89]);
      const newBytes = await doc.save();
      pdfDocRef.current = null;
      lastLoadedBytesRef.current = null;
      setPdfBytes(newBytes);
      setTotalPages(doc.getPageCount());
      setCurrentPage(doc.getPageCount());
      setPageThumbnails({});
    } catch (e) {
      console.error(e);
    }
  };

  const deleteCurrentPage = async () => {
    if (!pdfBytes || totalPages <= 1) {
      alert("Cannot delete the only page in document.");
      return;
    }
    if (!confirm(`Delete Page ${currentPage}?`)) return;
    try {
      const doc = await PDFDocument.load(pdfBytes.slice(0), { ignoreEncryption: true });
      doc.removePage(currentPage - 1);
      const newBytes = await doc.save();
      pdfDocRef.current = null;
      lastLoadedBytesRef.current = null;
      setPdfBytes(newBytes);
      setTotalPages(doc.getPageCount());
      setCurrentPage(Math.min(currentPage, doc.getPageCount()));
      setExtractedTexts({});
      setPageThumbnails({});
    } catch (e) {
      console.error(e);
    }
  };

  // Canvas drawing & annotation handlers
  const handleOverlayMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!overlayCanvasRef.current) return;
    const rect = overlayCanvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === "edit_text") {
      // Do not unmount active inline <input> on mousedown so its onBlur commits edits cleanly
      return;
    }

    if (activeTool === "add_text") {
      saveStateForUndo();
      const newAnno: AnnotationItem = {
        id: `text_${Date.now()}`,
        page: currentPage,
        type: "text",
        x,
        y,
        width: 180,
        height: 32,
        text: "New Text Line",
        fontSize: toolbarFontSize || 16,
        fontFamily: toolbarFontFamily,
        color: toolbarColor,
        isBold: toolbarBold,
        isItalic: toolbarItalic,
      };
      setAnnotations((prev) => [...prev, newAnno]);
      setActiveEditingId(newAnno.id);
      setActiveTool("edit_text");
    } else if (activeTool === "draw" || activeTool === "highlight") {
      setIsDrawing(true);
      setCurrentStroke([{ x, y }]);
    } else if (activeTool === "whiteout") {
      saveStateForUndo();
      const newAnno: AnnotationItem = {
        id: `whiteout_${Date.now()}`,
        page: currentPage,
        type: "whiteout",
        x,
        y,
        width: 120,
        height: 28,
        color: "#ffffff",
      };
      setAnnotations((prev) => [...prev, newAnno]);
      setActiveTool("select");
    } else if (activeTool === "shape") {
      saveStateForUndo();
      const newAnno: AnnotationItem = {
        id: `shape_${Date.now()}`,
        page: currentPage,
        type: "shape",
        shapeType: selectedShape,
        x,
        y,
        width: 140,
        height: 90,
        color: strokeColor,
        strokeWidth,
      };
      setAnnotations((prev) => [...prev, newAnno]);
      setActiveTool("select");
    }
  };

  const handleOverlayMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || !overlayCanvasRef.current) return;
    const rect = overlayCanvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCurrentStroke((prev) => [...prev, { x, y }]);
  };

  const handleOverlayMouseUp = () => {
    if (isDrawing && currentStroke.length > 1) {
      saveStateForUndo();
      const newAnno: AnnotationItem = {
        id: `stroke_${Date.now()}`,
        page: currentPage,
        type: activeTool === "highlight" ? "highlight" : "draw",
        x: 0,
        y: 0,
        width: pageViewport.width,
        height: pageViewport.height,
        points: currentStroke,
        color: activeTool === "highlight" ? "rgba(255, 235, 59, 0.45)" : strokeColor,
        strokeWidth: activeTool === "highlight" ? 18 : strokeWidth,
      };
      setAnnotations((prev) => [...prev, newAnno]);
    }
    setIsDrawing(false);
    setCurrentStroke([]);
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool === "edit_text" && e.target === overlayCanvasRef.current) {
      activeEditFlushRef.current?.();
      setSelectedTextId(null);
      setActiveEditingId(null);
      setDetectedBadgeText(null);
    }
  };

  // Handle dragging annotations across the document canvas
  const handleAnnoMouseDown = (e: React.MouseEvent, anno: AnnotationItem) => {
    e.stopPropagation();
    setSelectedTextId(anno.id);
    if (anno.type === "text") {
      setToolbarFontFamily(anno.fontFamily || "Helvetica");
      setToolbarFontSize(anno.fontSize || 16);
      setToolbarBold(!!anno.isBold);
      setToolbarItalic(!!anno.isItalic);
      setToolbarColor(anno.color || "#19191e");
      setDetectedBadgeText(`Text Element (${anno.fontFamily || "Helvetica"})`);
    } else if (anno.type === "shape") {
      setDetectedBadgeText(`Shape (${anno.shapeType || "rectangle"})`);
    } else if (anno.type === "signature") {
      setDetectedBadgeText("Signature");
    } else if (anno.type === "whiteout") {
      setDetectedBadgeText("Whiteout Box");
    }

    if (activeTool === "select" || activeTool === "edit_text") {
      dragStartRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: anno.x,
        origY: anno.y,
        moved: false,
      };
      setDraggingAnnoId(anno.id);
    }
  };

  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      if (!draggingAnnoId || !dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.startX;
      const dy = e.clientY - dragStartRef.current.startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        dragStartRef.current.moved = true;
      }
      const newX = Math.max(0, dragStartRef.current.origX + dx);
      const newY = Math.max(0, dragStartRef.current.origY + dy);
      setAnnotations((prev) =>
        prev.map((a) => (a.id === draggingAnnoId ? { ...a, x: newX, y: newY } : a))
      );
    };

    const handleWindowMouseUp = () => {
      if (draggingAnnoId && dragStartRef.current?.moved) {
        saveStateForUndo();
      }
      setDraggingAnnoId(null);
      dragStartRef.current = null;
    };

    if (draggingAnnoId) {
      window.addEventListener("mousemove", handleWindowMouseMove);
      window.addEventListener("mouseup", handleWindowMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleWindowMouseMove);
      window.removeEventListener("mouseup", handleWindowMouseUp);
    };
  }, [draggingAnnoId, saveStateForUndo]);

  // Select an item and synchronize typography toolbar
  const handleSelectTextItem = (item: ExtractedTextItem) => {
    setSelectedTextId(item.id);
    const exactMatch = AVAILABLE_FONTS.find(
      (f) => f.value.toLowerCase() === (item.fontInfo.family || "").toLowerCase()
    );
    const familyToSet = exactMatch
      ? exactMatch.value
      : item.fontInfo.family ||
        (item.fontInfo.pdfLibFont === StandardFonts.TimesRoman ||
        item.fontInfo.pdfLibFont === StandardFonts.TimesRomanBold ||
        item.fontInfo.pdfLibFont === StandardFonts.TimesRomanItalic ||
        item.fontInfo.pdfLibFont === StandardFonts.TimesRomanBoldItalic
          ? "Times New Roman"
          : item.fontInfo.pdfLibFont === StandardFonts.Courier ||
              item.fontInfo.pdfLibFont === StandardFonts.CourierBold ||
              item.fontInfo.pdfLibFont === StandardFonts.CourierOblique ||
              item.fontInfo.pdfLibFont === StandardFonts.CourierBoldOblique
            ? "Courier New"
            : "Helvetica");
    setToolbarFontFamily(familyToSet);
    setToolbarFontSize(Math.round(item.ptFontSize));
    setToolbarBold(item.fontInfo.isBold);
    setToolbarItalic(item.fontInfo.isItalic);
    setToolbarColor(item.color || "#19191e");
    setDetectedBadgeText(`⚡ Auto-Detected: ${item.fontInfo.displayName || familyToSet}`);
  };

  // Text In-Place Editing Commit
  const handleUpdateExtractedText = (id: string, newText: string) => {
    const pageTexts = extractedTextsRef.current[currentPage] || [];
    const item = pageTexts.find((t) => t.id === id);
    if (!item) return;

    if (newText !== item.text) {
      saveStateForUndo();
    }

    const isChanged = newText.trim() !== item.originalText.trim() || item.isEdited;
    const updatedItem = { ...item, text: newText, isEdited: isChanged };

    if (isChanged) {
      whiteoutCanvasItem(updatedItem);
    }

    setExtractedTexts((prev) => {
      const currentList = prev[currentPage] || [];
      const updated = currentList.map((t) => (t.id === id ? updatedItem : t));
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });
  };

  // Typography Toolbar Controls Handler
  const handleToolbarFontFamilyChange = async (newFamily: string) => {
    saveStateForUndo();
    setToolbarFontFamily(newFamily);
    const matchingOption = AVAILABLE_FONTS.find((f) => f.value === newFamily);
    if (matchingOption?.source === "google") {
      let fontToastId: string | null = null;
      const fontTimer = setTimeout(() => {
        fontToastId = showToast(`Loading ${newFamily} font...`, "loading", 0);
      }, 300);
      try {
        const loaded = await loadGoogleFont(newFamily);
        if (typeof document !== "undefined" && document.fonts) {
          await document.fonts.load(`16px "${newFamily}"`).catch(() => { });
        }
        if (fontToastId) {
          if (loaded) {
            updateToast(fontToastId, `${newFamily} font ready`, "success", 1800);
          } else {
            updateToast(fontToastId, `Could not load ${newFamily}, using fallback font`, "error", 3500);
          }
        }
      } finally {
        clearTimeout(fontTimer);
      }
    }

    if (!selectedTextId) return;

    setExtractedTexts((prev) => {
      const pageTexts = prev[currentPage] || [];
      const updated = pageTexts.map((item) => {
        if (item.id === selectedTextId) {
          const pdfLibFont = getPdfLibFont(newFamily, item.fontInfo.isBold, item.fontInfo.isItalic);
          whiteoutCanvasItem(item);
          return {
            ...item,
            fontInfo: {
              ...item.fontInfo,
              family: newFamily,
              source: matchingOption?.source || "google",
              displayName: `${newFamily}${
                matchingOption?.source === "google"
                  ? " (Google Font)"
                  : matchingOption?.source === "system"
                    ? " (System Font)"
                    : ""
              }${item.fontInfo.isBold ? " Bold" : ""}`,
              cssFamily: matchingOption?.cssFamily || item.fontInfo.cssFamily,
              pdfLibFont,
            },
            isEdited: true,
          };
        }
        return item;
      });
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });

    setAnnotations((prev) =>
      prev.map((anno) =>
        anno.id === selectedTextId ? { ...anno, fontFamily: newFamily } : anno
      )
    );
  };

  const handleToolbarFontSizeStep = (step: number) => {
    saveStateForUndo();
    const newSize = Math.max(6, Math.min(72, toolbarFontSize + step));
    setToolbarFontSize(newSize);
    if (!selectedTextId) return;

    setExtractedTexts((prev) => {
      const pageTexts = prev[currentPage] || [];
      const updated = pageTexts.map((item) => {
        if (item.id === selectedTextId) {
          whiteoutCanvasItem(item);
          return {
            ...item,
            ptFontSize: newSize,
            fontSize: Math.round(newSize * zoom),
            isEdited: true,
          };
        }
        return item;
      });
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });

    setAnnotations((prev) =>
      prev.map((anno) =>
        anno.id === selectedTextId ? { ...anno, fontSize: newSize } : anno
      )
    );
  };

  const handleToolbarBoldToggle = () => {
    saveStateForUndo();
    const nextBold = !toolbarBold;
    setToolbarBold(nextBold);
    if (!selectedTextId) return;

    setExtractedTexts((prev) => {
      const pageTexts = prev[currentPage] || [];
      const updated = pageTexts.map((item) => {
        if (item.id === selectedTextId) {
          const pdfLibFont = getPdfLibFont(item.fontInfo.family, nextBold, item.fontInfo.isItalic);
          whiteoutCanvasItem(item);
          return {
            ...item,
            fontInfo: {
              ...item.fontInfo,
              isBold: nextBold,
              displayName: `${item.fontInfo.family}${nextBold ? " Bold" : ""}`,
              pdfLibFont,
            },
            isEdited: true,
          };
        }
        return item;
      });
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });

    setAnnotations((prev) =>
      prev.map((anno) =>
        anno.id === selectedTextId ? { ...anno, isBold: nextBold } : anno
      )
    );
  };

  const handleToolbarItalicToggle = () => {
    saveStateForUndo();
    const nextItalic = !toolbarItalic;
    setToolbarItalic(nextItalic);
    if (!selectedTextId) return;

    setExtractedTexts((prev) => {
      const pageTexts = prev[currentPage] || [];
      const updated = pageTexts.map((item) => {
        if (item.id === selectedTextId) {
          const pdfLibFont = getPdfLibFont(item.fontInfo.family, item.fontInfo.isBold, nextItalic);
          whiteoutCanvasItem(item);
          return {
            ...item,
            fontInfo: {
              ...item.fontInfo,
              isItalic: nextItalic,
              displayName: `${item.fontInfo.family}${nextItalic ? " Italic" : ""}`,
              pdfLibFont,
            },
            isEdited: true,
          };
        }
        return item;
      });
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });

    setAnnotations((prev) =>
      prev.map((anno) =>
        anno.id === selectedTextId ? { ...anno, isItalic: nextItalic } : anno
      )
    );
  };

  const handleToolbarColorChange = (newColor: string) => {
    saveStateForUndo();
    setToolbarColor(newColor);
    if (!selectedTextId) return;

    setExtractedTexts((prev) => {
      const pageTexts = prev[currentPage] || [];
      const updated = pageTexts.map((item) => {
        if (item.id === selectedTextId) {
          whiteoutCanvasItem(item);
          return {
            ...item,
            color: newColor,
            isEdited: true,
          };
        }
        return item;
      });
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });

    setAnnotations((prev) =>
      prev.map((anno) =>
        anno.id === selectedTextId ? { ...anno, color: newColor } : anno
      )
    );
  };

  const handleDeleteSelectedText = useCallback(() => {
    if (!selectedTextId) return;
    saveStateForUndo();

    setExtractedTexts((prev) => {
      const pageTexts = prev[currentPage] || [];
      const updated = pageTexts.map((item) => {
        if (item.id === selectedTextId) {
          whiteoutCanvasItem(item);
          return { ...item, text: "", isEdited: true };
        }
        return item;
      });
      const next = { ...prev, [currentPage]: updated };
      extractedTextsRef.current = next;
      return next;
    });

    setAnnotations((prev) => prev.filter((a) => a.id !== selectedTextId));

    setSelectedTextId(null);
    setActiveEditingId(null);
    setDetectedBadgeText(null);
  }, [selectedTextId, currentPage, saveStateForUndo, whiteoutCanvasItem]);

  const handleDuplicateSelected = useCallback(() => {
    if (!selectedTextId) return;
    saveStateForUndo();

    const existingAnno = annotationsRef.current.find((a) => a.id === selectedTextId);
    if (existingAnno) {
      const dupAnno: AnnotationItem = {
        ...existingAnno,
        id: `${existingAnno.type}_${Date.now()}`,
        x: existingAnno.x + 20,
        y: existingAnno.y + 20,
      };
      setAnnotations((prev) => [...prev, dupAnno]);
      setSelectedTextId(dupAnno.id);
      return;
    }

    const pageTexts = extractedTextsRef.current[currentPage] || [];
    const item = pageTexts.find((t) => t.id === selectedTextId);
    if (item) {
      const newAnno: AnnotationItem = {
        id: `text_${Date.now()}`,
        page: currentPage,
        type: "text",
        x: item.tx * zoom + 20,
        y: pageViewport.height - item.ty * zoom + 10,
        width: Math.max(item.ptWidth * zoom, 120),
        height: Math.max(item.ptHeight * zoom, 30),
        text: item.text,
        fontSize: item.ptFontSize,
        fontFamily: item.fontInfo.family,
        color: item.color || "#19191e",
        isBold: item.fontInfo.isBold,
        isItalic: item.fontInfo.isItalic,
      };
      setAnnotations((prev) => [...prev, newAnno]);
      setSelectedTextId(newAnno.id);
    }
  }, [selectedTextId, currentPage, zoom, pageViewport.height, saveStateForUndo]);

  // Global Keyboard Shortcuts (Undo, Redo, Delete, Duplicate, Deselect)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      // Undo: Cmd/Ctrl+Z
      if (isCmdOrCtrl && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (!isInputFocused) {
          e.preventDefault();
          handleUndo();
        }
      }

      // Redo: Cmd/Ctrl+Shift+Z or Cmd/Ctrl+Y
      if (
        (isCmdOrCtrl && e.key.toLowerCase() === "z" && e.shiftKey) ||
        (isCmdOrCtrl && e.key.toLowerCase() === "y")
      ) {
        if (!isInputFocused) {
          e.preventDefault();
          handleRedo();
        }
      }

      // Duplicate: Cmd/Ctrl+D
      if (isCmdOrCtrl && e.key.toLowerCase() === "d") {
        if (!isInputFocused && selectedTextId) {
          e.preventDefault();
          handleDuplicateSelected();
        }
      }

      // Delete: Delete or Backspace
      if ((e.key === "Delete" || e.key === "Backspace") && !isInputFocused) {
        if (selectedTextId) {
          e.preventDefault();
          handleDeleteSelectedText();
        }
      }

      // Escape: Deselect
      if (e.key === "Escape") {
        setSelectedTextId(null);
        setActiveEditingId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTextId, handleUndo, handleRedo, handleDuplicateSelected, handleDeleteSelectedText]);

  const dataUrlToUint8Array = (dataUrl: string): Uint8Array => {
    const parts = dataUrl.split(",");
    const base64 = parts[1] || parts[0];
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  };

  const sanitizeForPdf = (text: string): string => {
    if (!text) return "";
    return text
      .replace(/₹\s*/g, "Rs. ")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2014/g, "--")
      .replace(/\u2013/g, "-")
      .replace(/\u2026/g, "...")
      .replace(/\u2022/g, "*")
      .replace(/\u2192/g, "->")
      .replace(/\u2190/g, "<-")
      .replace(/\u00A0/g, " ")
      .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
  };

  const safeEncodeForPdfFont = (text: string, font: PDFFont): string => {
    if (!text) return "";
    let out = "";
    for (const ch of text) {
      try {
        font.encodeText(ch);
        out += ch;
      } catch {
        if (ch === "₹") out += "Rs. ";
        else if (ch === "€") out += "EUR ";
        else if (ch === "£") out += "GBP ";
        else if (ch === "¥") out += "YEN ";
        else if (ch === "→") out += "->";
        else if (ch === "←") out += "<-";
        else if (ch === "✓") out += "v";
        else if (ch === "★") out += "*";
        else if (ch === "•") out += "*";
        else if (ch === "–" || ch === "—") out += "-";
        else if (ch === "“" || ch === "”") out += '"';
        else if (ch === "‘" || ch === "’") out += "'";
        else if (ch === "…") out += "...";
        else out += " ";
      }
    }
    return out;
  };

  // Save / Export PDF
  const handleExportPdf = async () => {
    if (!pdfBytes) return;
    // Flush any active inline edit before exporting so latest edits are never missed
    activeEditFlushRef.current?.();
    setEditorError(null);
    setIsSaving(true);

    let exportToastId: string | null = null;
    const slowTimer = setTimeout(() => {
      exportToastId = showToast("Updating & exporting PDF...", "loading", 0);
    }, 250);

    try {
      const doc = await PDFDocument.load(pdfBytes.slice(0), { ignoreEncryption: true });
      const fontCache = new Map<StandardFonts, PDFFont>();
      const getFont = async (fontType: StandardFonts) => {
        if (!fontCache.has(fontType)) {
          const embedded = await doc.embedFont(fontType);
          fontCache.set(fontType, embedded);
        }
        return fontCache.get(fontType)!;
      };

      // Apply rotations
      Object.entries(pageRotations).forEach(([pStr, rot]) => {
        const pNum = Number(pStr);
        if (pNum >= 1 && pNum <= doc.getPageCount()) {
          const page = doc.getPage(pNum - 1);
          page.setRotation(degrees(rot));
        }
      });

      const latestExtracted = extractedTextsRef.current;
      const latestAnnotations = annotationsRef.current;

      // Apply edited texts & whiteouts
      for (let pNum = 1; pNum <= doc.getPageCount(); pNum++) {
        const page = doc.getPage(pNum - 1);
        const pageTexts = latestExtracted[pNum] || [];

        for (const item of pageTexts) {
          if (item.isEdited) {
            const pdfX = item.tx;
            const pdfY = item.ty;
            const pdfW = item.ptWidth;
            const pdfSize = item.ptFontSize;

            // Precise whiteout rectangle to eliminate original vector text without bleeding into adjacent columns or grid lines
            const clearLeft = Math.max(0, pdfX - 1.5);
            const clearBottom = Math.max(0, pdfY - pdfSize * 0.28);
            const clearWidth = Math.max(pdfW + 2.5, (item.originalText || "").length * (pdfSize * 0.58) + 2.5);
            const clearHeight = pdfSize * 1.30;

            page.drawRectangle({
              x: clearLeft,
              y: clearBottom,
              width: clearWidth,
              height: clearHeight,
              color: rgb(1, 1, 1),
            });

            // Draw replacement text if not deleted
            if (item.text.trim().length > 0) {
              try {
                const selectedFont = await getFont(
                  item.fontInfo.pdfLibFont || StandardFonts.Helvetica
                );
                const cleanText = safeEncodeForPdfFont(sanitizeForPdf(item.text), selectedFont);
                const textColor = hexToPdfRgb(item.color || "#19191e");

                page.drawText(cleanText, {
                  x: pdfX,
                  y: pdfY,
                  size: pdfSize,
                  font: selectedFont,
                  color: textColor,
                });
              } catch (textErr) {
                console.warn("Could not draw text:", item.text, textErr);
              }
            }
          }
        }
      }

      // Apply annotations
      for (const anno of latestAnnotations) {
        if (anno.page > doc.getPageCount()) continue;
        const page = doc.getPage(anno.page - 1);
        const pageHeightPts = page.getHeight();

        const pdfX = anno.x / zoom;
        const pdfY = pageHeightPts - (anno.y + anno.height) / zoom;
        const pdfW = anno.width / zoom;
        const pdfH = anno.height / zoom;

        try {
          if (anno.type === "whiteout") {
            page.drawRectangle({
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
              color: rgb(1, 1, 1),
            });
          } else if (anno.type === "shape") {
            if (anno.shapeType === "rectangle") {
              page.drawRectangle({
                x: pdfX,
                y: pdfY,
                width: pdfW,
                height: pdfH,
                borderColor: hexToPdfRgb(anno.color || "#121212"),
                borderWidth: (anno.strokeWidth || 2) / zoom,
              });
            } else if (anno.shapeType === "circle") {
              page.drawEllipse({
                x: pdfX + pdfW / 2,
                y: pdfY + pdfH / 2,
                xScale: pdfW / 2,
                yScale: pdfH / 2,
                borderColor: hexToPdfRgb(anno.color || "#121212"),
                borderWidth: (anno.strokeWidth || 2) / zoom,
              });
            }
          } else if (anno.type === "text" && anno.text) {
            const pdfLibFont = getPdfLibFont(
              anno.fontFamily || "Helvetica",
              !!anno.isBold,
              !!anno.isItalic
            );
            const font = await getFont(pdfLibFont);
            const cleanText = safeEncodeForPdfFont(sanitizeForPdf(anno.text), font);
            page.drawText(cleanText, {
              x: pdfX,
              y: pdfY,
              size: (anno.fontSize || 16) / zoom,
              font: font,
              color: hexToPdfRgb(anno.color || "#19191e"),
            });
          } else if (anno.type === "signature" && anno.imageData) {
            const imgBytes = dataUrlToUint8Array(anno.imageData);
            const embeddedImg = await doc.embedPng(imgBytes);
            page.drawImage(embeddedImg, {
              x: pdfX,
              y: pdfY,
              width: pdfW,
              height: pdfH,
            });
          } else if (
            (anno.type === "draw" || anno.type === "highlight") &&
            anno.points &&
            anno.points.length > 1
          ) {
            const isHighlight = anno.type === "highlight";
            const strokeColorRgb = isHighlight
              ? rgb(1, 0.92, 0.23)
              : hexToPdfRgb(anno.color || "#19191e");
            const opacity = isHighlight ? 0.45 : 1.0;
            const thickness = (anno.strokeWidth || (isHighlight ? 18 : 2)) / zoom;

            for (let i = 0; i < anno.points.length - 1; i++) {
              const pt1 = anno.points[i];
              const pt2 = anno.points[i + 1];
              page.drawLine({
                start: {
                  x: pt1.x / zoom,
                  y: pageHeightPts - pt1.y / zoom,
                },
                end: {
                  x: pt2.x / zoom,
                  y: pageHeightPts - pt2.y / zoom,
                },
                thickness,
                color: strokeColorRgb,
                opacity,
              });
            }
          }
        } catch (annoErr) {
          console.warn("Could not apply annotation:", anno, annoErr);
        }
      }

      const finalBytes = await doc.save({ useObjectStreams: false });
      const cleanBytes = new Uint8Array(finalBytes.length);
      cleanBytes.set(finalBytes);
      const blob = new Blob([cleanBytes], { type: "application/pdf" });
      const outputFilename = docName.replace(/\.pdf$/i, "") + "-edited.pdf";

      try {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = outputFilename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 1500);
      } catch (dlErr) {
        console.warn("Direct download fallback:", dlErr);
        saveAs(blob, outputFilename);
      }

      if (exportToastId) {
        updateToast(exportToastId, `Downloaded "${outputFilename}"`, "success", 3200);
      } else {
        showToast(`Downloaded "${outputFilename}"`, "success", 3000);
      }
    } catch (e) {
      console.error("Export error:", e);
      const msg = "Failed to export PDF: " + (e instanceof Error ? e.message : String(e));
      setEditorError(msg);
      if (exportToastId) {
        updateToast(exportToastId, msg, "error", 5500);
      } else {
        showToast(msg, "error", 5500);
      }
    } finally {
      clearTimeout(slowTimer);
      setIsSaving(false);
    }
  };

  // Stamp Signature onto Canvas
  const applySignature = () => {
    let dataUrl = "";
    if (signatureMode === "draw" && sigCanvasRef.current) {
      dataUrl = sigCanvasRef.current.toDataURL("image/png");
    } else {
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.font = "italic 42px 'Brush Script MT', 'Dancing Script', cursive, sans-serif";
        ctx.fillStyle = "#111827";
        ctx.fillText(typedSignature, 20, 75);
        dataUrl = canvas.toDataURL("image/png");
      }
    }

    if (dataUrl) {
      saveStateForUndo();
      const newAnno: AnnotationItem = {
        id: `sig_${Date.now()}`,
        page: currentPage,
        type: "signature",
        x: pageViewport.width / 2 - 90,
        y: pageViewport.height / 2 - 35,
        width: 180,
        height: 70,
        imageData: dataUrl,
      };
      setAnnotations((prev) => [...prev, newAnno]);
      setIsSignatureModalOpen(false);
      setActiveTool("select");
    }
  };

  const clearSigCanvas = () => {
    if (sigCanvasRef.current) {
      const ctx = sigCanvasRef.current.getContext("2d");
      ctx?.clearRect(0, 0, sigCanvasRef.current.width, sigCanvasRef.current.height);
    }
  };

  const currentPageTexts = extractedTexts[currentPage] || [];
  const currentPageAnnotations = annotations.filter((a) => a.page === currentPage);

  return (
    <div className="pdf-editor-root">
      {/* Top Header Bar */}
      <header className="pdf-editor-header">
        <div className="pdf-header-left">
          <Link href="/" className="pdf-back-btn" title="Back to Studio">
            <ArrowLeft size={18} />
          </Link>
          <div className="pdf-file-info">
            <div className="pdf-file-title-wrap">
              <span className="pdf-file-name">{docName}</span>
              <Badge tone="info" size="sm">
                PDF Editor
              </Badge>
            </div>
            <span className="pdf-file-subtext">
              Page {currentPage} of {totalPages} • Precision Typography Engine Active
            </span>
          </div>
        </div>

        {/* Center Page Stepper & Zoom */}
        <div className="pdf-header-center">
          <div className="pdf-page-stepper">
            <Tooltip content="Previous Page">
              <Button
                variant="ghost"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => {
                  activeEditFlushRef.current?.();
                  setCurrentPage((p) => Math.max(1, p - 1));
                }}
              >
                <ChevronLeft size={16} />
              </Button>
            </Tooltip>
            <Badge tone="neutral" size="sm" pill>
              {currentPage} / {totalPages}
            </Badge>
            <Tooltip content="Next Page">
              <Button
                variant="ghost"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => {
                  activeEditFlushRef.current?.();
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                }}
              >
                <ChevronRight size={16} />
              </Button>
            </Tooltip>
          </div>

          <div className="pdf-zoom-control">
            <Tooltip content="Zoom Out">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              >
                <ZoomOut size={15} />
              </Button>
            </Tooltip>
            <Badge tone="neutral" size="sm">
              {Math.round(zoom * 100)}%
            </Badge>
            <Tooltip content="Zoom In">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.25).toFixed(2))))}
              >
                <ZoomIn size={15} />
              </Button>
            </Tooltip>
          </div>

          <div className="pdf-history-buttons">
            <Tooltip content="Undo (Ctrl+Z)">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
              >
                <Undo2 size={16} />
              </Button>
            </Tooltip>
            <Tooltip content="Redo (Ctrl+Y)">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
              >
                <Redo2 size={16} />
              </Button>
            </Tooltip>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="pdf-header-right">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="application/pdf"
            hidden
          />
          <Button
            variant="secondary"
            size="md"
            onClick={() => fileInputRef.current?.click()}
          >
            Open Another PDF
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={isSaving}
            onClick={handleExportPdf}
          >
            <Download size={16} className="notice-icon" />
            Download PDF
          </Button>
        </div>
      </header>

      {editorError && (
        <div className="notice-box notice-danger pdf-editor-error-banner" role="alert">
          <div className="flex-align-gap-sm">
            <AlertCircle size={18} className="notice-icon" />
            <span>{editorError}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={() => setEditorError(null)}
            aria-label="Dismiss error"
          >
            <X size={15} />
          </Button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="pdf-workspace-body">
        {/* Left Thumbnails Strip */}
        <aside className="pdf-thumbnail-sidebar">
          <div className="pdf-sidebar-title-row">
            <span>Pages ({totalPages})</span>
            <div className="pdf-sidebar-actions">
              <Tooltip content="Rotate Page 90° Clockwise">
                <Button variant="ghost" size="sm" onClick={rotateCurrentPage}>
                  <RotateCw size={14} />
                </Button>
              </Tooltip>
              <Tooltip content="Add Blank Page">
                <Button variant="ghost" size="sm" onClick={addBlankPage}>
                  <Plus size={14} />
                </Button>
              </Tooltip>
              <Tooltip content="Delete Current Page">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={deleteCurrentPage}
                  disabled={totalPages <= 1}
                >
                  <Trash2 size={14} />
                </Button>
              </Tooltip>
            </div>
          </div>

          <div className="pdf-thumbnail-list">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
              <div
                key={pNum}
                className={`pdf-thumbnail-card ${currentPage === pNum ? "pdf-thumbnail-active" : ""
                  }`}
                onClick={() => {
                  activeEditFlushRef.current?.();
                  setCurrentPage(pNum);
                }}
              >
                <div className="pdf-thumbnail-preview">
                  <span className="pdf-thumbnail-badge">{pNum}</span>
                  {pageThumbnails[pNum] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pageThumbnails[pNum]}
                      alt={`Page ${pNum}`}
                      className="pdf-thumbnail-image"
                    />
                  ) : (
                    <FileText size={32} className="pdf-thumbnail-icon" />
                  )}
                </div>
                <span className="pdf-thumbnail-label">Page {pNum}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Central Stage & Interactive Toolbar */}
        <main className="pdf-main-editor-stage">
          {/* Floating Top Tool Palette with UI ARC Segmented Control */}
          <div className="pdf-tool-palette-arc">
            <SegmentedControl
              options={[
                { value: "edit_text", label: "Edit Text" },
                { value: "add_text", label: "Add Text" },
                { value: "draw", label: "Draw" },
                { value: "highlight", label: "Highlight" },
                { value: "whiteout", label: "Whiteout" },
                { value: "shape", label: "Shapes" },
              ]}
              value={activeTool === "signature" ? "edit_text" : activeTool}
              onValueChange={(val) => {
                activeEditFlushRef.current?.();
                setActiveTool(val as EditorTool);
                if (val !== "edit_text") {
                  setSelectedTextId(null);
                  setActiveEditingId(null);
                }
              }}
            />
            <Button
              variant={activeTool === "signature" ? "primary" : "secondary"}
              size="sm"
              onClick={() => setIsSignatureModalOpen(true)}
            >
              <Check size={14} className="notice-icon" />
              Sign Document
            </Button>
          </div>

          {/* Full Typography Controls Toolbar for Edit Text & Add Text */}
          {(activeTool === "edit_text" || activeTool === "add_text") && (
            <div className="pdf-typography-toolbar">
              {/* Font Family Selector */}
              <div className="flex-align-gap-sm">
                <Type size={14} className="text-secondary" />
                <DropdownMenu
                  label={AVAILABLE_FONTS.find((f) => f.value === toolbarFontFamily)?.label || toolbarFontFamily}
                  align="start"
                  items={[
                    ...AVAILABLE_FONTS.filter((f) => f.group === "Google Fonts").map((font) => ({
                      label: font.label,
                      selected: toolbarFontFamily === font.value,
                      onSelect: () => handleToolbarFontFamilyChange(font.value),
                    })),
                    ...AVAILABLE_FONTS.filter((f) => f.group === "System & Default Fonts").map((font, idx) => ({
                      label: font.label,
                      selected: toolbarFontFamily === font.value,
                      separatorBefore: idx === 0,
                      onSelect: () => handleToolbarFontFamilyChange(font.value),
                    })),
                  ]}
                />
              </div>

              {/* Font Size Stepper */}
              <div className="pdf-size-stepper">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="pdf-size-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToolbarFontSizeStep(-1)}
                  title="Decrease Font Size"
                  aria-label="Decrease Font Size"
                >
                  -
                </Button>
                <span className="pdf-size-val">{toolbarFontSize} pt</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="pdf-size-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleToolbarFontSizeStep(1)}
                  title="Increase Font Size"
                  aria-label="Increase Font Size"
                >
                  +
                </Button>
              </div>

              {/* Bold Toggle */}
              <Button
                type="button"
                variant={toolbarBold ? "primary" : "secondary"}
                size="sm"
                className="pdf-style-toggle"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleToolbarBoldToggle}
                title="Bold (Toggle)"
                aria-label="Toggle Bold"
                aria-pressed={toolbarBold}
              >
                <Bold size={13} />
              </Button>

              {/* Italic Toggle */}
              <Button
                type="button"
                variant={toolbarItalic ? "primary" : "secondary"}
                size="sm"
                className="pdf-style-toggle"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleToolbarItalicToggle}
                title="Italic (Toggle)"
                aria-label="Toggle Italic"
                aria-pressed={toolbarItalic}
              >
                <Italic size={13} />
              </Button>

              {/* Text Color Swatches */}
              <div className="pdf-color-swatches">
                {[
                  { hex: "#111827", cls: "pdf-swatch-111827", label: "Black" },
                  { hex: "#4b5563", cls: "pdf-swatch-4b5563", label: "Slate" },
                  { hex: "#2563eb", cls: "pdf-swatch-2563eb", label: "Blue" },
                  { hex: "#dc2626", cls: "pdf-swatch-dc2626", label: "Red" },
                  { hex: "#16a34a", cls: "pdf-swatch-16a34a", label: "Green" },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    className={`pdf-color-dot ${c.cls} ${toolbarColor === c.hex ? "active" : ""}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleToolbarColorChange(c.hex)}
                    title={c.label}
                    aria-label={`Text color ${c.label}`}
                    aria-pressed={toolbarColor === c.hex}
                  />
                ))}
              </div>

              {/* Delete Text Button */}
              {selectedTextId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleDeleteSelectedText}
                  title="Clear / Delete Selected Item (Delete)"
                  className="text-danger"
                >
                  <Trash2 size={13} className="notice-icon" />
                  Delete
                </Button>
              )}

              {/* Duplicate Item Button */}
              {selectedTextId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleDuplicateSelected}
                  title="Duplicate Selected Item (Ctrl+D)"
                >
                  <Plus size={13} className="notice-icon" />
                  Duplicate
                </Button>
              )}

              {/* Detected Font Match Badge */}
              {detectedBadgeText && (
                <Badge tone="neutral" size="sm" pill>
                  {detectedBadgeText.replace("⚡ Auto-Detected: ", "Auto: ")}
                </Badge>
              )}
            </div>
          )}

          {/* Contextual Stroke & Color Controls for Draw & Shape */}
          {(activeTool === "draw" || activeTool === "shape") && (
            <div className="pdf-tool-subbar-arc">
              {activeTool === "shape" && (
                <SegmentedControl
                  options={[
                    { value: "rectangle", label: "Rectangle" },
                    { value: "circle", label: "Circle" },
                  ]}
                  value={selectedShape}
                  onValueChange={(val) => setSelectedShape(val as ShapeType)}
                />
              )}
              <div className="pdf-subbar-colors">
                {[
                  { hex: "#19191e", cls: "pdf-swatch-19191e", label: "Charcoal" },
                  { hex: "#2563eb", cls: "pdf-swatch-2563eb", label: "Blue" },
                  { hex: "#dc2626", cls: "pdf-swatch-dc2626", label: "Red" },
                  { hex: "#16a34a", cls: "pdf-swatch-16a34a", label: "Green" },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    className={`pdf-color-dot ${c.cls} ${strokeColor === c.hex ? "active" : ""}`}
                    onClick={() => setStrokeColor(c.hex)}
                    title={c.label}
                    aria-label={`Stroke color ${c.label}`}
                    aria-pressed={strokeColor === c.hex}
                  />
                ))}
              </div>
              <div className="pdf-subbar-weights">
                <SegmentedControl
                  options={[
                    { value: "2", label: "2px" },
                    { value: "4", label: "4px" },
                    { value: "6", label: "6px" },
                  ]}
                  value={String(strokeWidth)}
                  onValueChange={(val) => setStrokeWidth(Number(val))}
                />
              </div>
            </div>
          )}

          {/* Canvas Scroll Viewport */}
          <div className="pdf-canvas-container">
            {isProcessing && (
              <div className="pdf-loading-overlay">
                <div className="pdf-loading-spinner" />
                <span>Loading Document...</span>
              </div>
            )}
            <div
              className="pdf-page-wrapper"
              style={{
                width: pageViewport.width,
                height: pageViewport.height,
              }}
            >
              {/* Rendered PDF Canvas */}
              <canvas ref={pdfCanvasRef} className="pdf-rendered-canvas" />

              {/* Interactive SVG/Annotation Overlay */}
              <div
                ref={overlayCanvasRef}
                className={`pdf-interactive-overlay ${activeTool}`}
                onMouseDown={handleOverlayMouseDown}
                onMouseMove={handleOverlayMouseMove}
                onMouseUp={handleOverlayMouseUp}
                onClick={handleOverlayClick}
              >
                {/* Extracted Text Items (Editable with line clustering and zero flicker) */}
                {currentPageTexts.map((item) => (
                  <EditableTextItem
                    key={item.id}
                    item={item}
                    zoom={zoom}
                    viewportHeight={pageViewport.height}
                    isEditing={activeEditingId === item.id}
                    isSelected={selectedTextId === item.id}
                    canEdit={activeTool === "edit_text"}
                    onSelect={() => handleSelectTextItem(item)}
                    onStartEdit={() => {
                      setActiveEditingId(item.id);
                      handleSelectTextItem(item);
                    }}
                    onCommit={(newText) => {
                      handleUpdateExtractedText(item.id, newText);
                      setActiveEditingId(null);
                    }}
                    onCancel={() => {
                      setActiveEditingId(null);
                    }}
                    registerFlush={registerActiveEditFlush}
                  />
                ))}

                {/* User Annotations */}
                {currentPageAnnotations.map((anno) => {
                  if (anno.type === "whiteout") {
                    return (
                      <div
                        key={anno.id}
                        className={`pdf-whiteout-block ${selectedTextId === anno.id ? "is-selected" : ""}`}
                        onMouseDown={(e) => handleAnnoMouseDown(e, anno)}
                        style={{
                          left: anno.x,
                          top: anno.y,
                          width: anno.width,
                          height: anno.height,
                        }}
                      />
                    );
                  }
                  if (anno.type === "shape" && anno.shapeType === "rectangle") {
                    return (
                      <div
                        key={anno.id}
                        className={`pdf-shape-rect ${selectedTextId === anno.id ? "is-selected" : ""}`}
                        onMouseDown={(e) => handleAnnoMouseDown(e, anno)}
                        style={{
                          left: anno.x,
                          top: anno.y,
                          width: anno.width,
                          height: anno.height,
                          borderWidth: `${anno.strokeWidth || 2}px`,
                          borderColor: anno.color || "#121212",
                        }}
                      />
                    );
                  }
                  if (anno.type === "shape" && anno.shapeType === "circle") {
                    return (
                      <div
                        key={anno.id}
                        className={`pdf-shape-circle ${selectedTextId === anno.id ? "is-selected" : ""}`}
                        onMouseDown={(e) => handleAnnoMouseDown(e, anno)}
                        style={{
                          left: anno.x,
                          top: anno.y,
                          width: anno.width,
                          height: anno.height,
                          borderWidth: `${anno.strokeWidth || 2}px`,
                          borderColor: anno.color || "#121212",
                        }}
                      />
                    );
                  }
                  if (anno.type === "signature" && anno.imageData) {
                    return (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={anno.id}
                        src={anno.imageData}
                        alt="Signature"
                        className={`pdf-placed-signature ${selectedTextId === anno.id ? "is-selected" : ""}`}
                        onMouseDown={(e) => handleAnnoMouseDown(e, anno)}
                        style={{
                          left: anno.x,
                          top: anno.y,
                          width: anno.width,
                          height: anno.height,
                        }}
                      />
                    );
                  }
                  if (anno.type === "text") {
                    const isAnnoEditing = activeEditingId === anno.id;
                    const isAnnoSelected = selectedTextId === anno.id;
                    const annoCssFamily =
                      AVAILABLE_FONTS.find((f) => f.value === anno.fontFamily)?.cssFamily ||
                      anno.fontFamily ||
                      "'Helvetica Neue', Helvetica, Arial, sans-serif";
                    return isAnnoEditing ? (
                      <input
                        key={anno.id}
                        type="text"
                        autoFocus
                        value={anno.text || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAnnotations((prev) =>
                            prev.map((a) => (a.id === anno.id ? { ...a, text: val } : a))
                          );
                        }}
                        onBlur={() => {
                          saveStateForUndo();
                          setActiveEditingId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            saveStateForUndo();
                            setActiveEditingId(null);
                          }
                          if (e.key === "Escape") {
                            setActiveEditingId(null);
                          }
                        }}
                        className="pdf-inline-text-input"
                        style={{
                          left: anno.x,
                          top: anno.y,
                          fontSize: `${anno.fontSize || 16}px`,
                          fontFamily: annoCssFamily,
                          color: anno.color || "#19191e",
                          fontWeight: anno.isBold ? 700 : 400,
                          fontStyle: anno.isItalic ? "italic" : "normal",
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <div
                        key={anno.id}
                        className={`pdf-added-text-box ${isAnnoSelected ? "is-selected" : ""}`}
                        onMouseDown={(e) => handleAnnoMouseDown(e, anno)}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setSelectedTextId(anno.id);
                          setActiveEditingId(anno.id);
                        }}
                        style={{
                          left: anno.x,
                          top: anno.y,
                          fontSize: `${anno.fontSize || 16}px`,
                          fontFamily: annoCssFamily,
                          color: anno.color || "#19191e",
                          fontWeight: anno.isBold ? 700 : 400,
                          fontStyle: anno.isItalic ? "italic" : "normal",
                        }}
                      >
                        {anno.text || "Text"}
                      </div>
                    );
                  }
                  if (
                    (anno.type === "draw" || anno.type === "highlight") &&
                    anno.points &&
                    anno.points.length > 1
                  ) {
                    const isHighlight = anno.type === "highlight";
                    return (
                      <svg
                        key={anno.id}
                        className={`pdf-drawn-stroke-svg ${isHighlight ? "is-highlight" : ""}`}
                        style={{
                          width: pageViewport.width,
                          height: pageViewport.height,
                        }}
                      >
                        <polyline
                          fill="none"
                          stroke={anno.color || (isHighlight ? "rgba(255, 235, 59, 0.45)" : "#19191e")}
                          strokeWidth={anno.strokeWidth || (isHighlight ? 18 : 2)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeOpacity={isHighlight ? 0.45 : 1}
                          points={anno.points.map((p) => `${p.x},${p.y}`).join(" ")}
                        />
                      </svg>
                    );
                  }
                  return null;
                })}

                {/* Active Freehand Drawing Stroke */}
                {isDrawing && currentStroke.length > 1 && (
                  <svg className="pdf-drawing-svg">
                    <polyline
                      fill="none"
                      stroke={
                        activeTool === "highlight"
                          ? "rgba(255, 235, 59, 0.55)"
                          : strokeColor
                      }
                      strokeWidth={activeTool === "highlight" ? 18 : strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={currentStroke.map((p) => `${p.x},${p.y}`).join(" ")}
                    />
                  </svg>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Signature Placement Modal */}
      <Dialog open={isSignatureModalOpen} onOpenChange={setIsSignatureModalOpen}>
        <DialogContent
          title="Create & Place Signature"
          description="Type in elegant cursive handwriting or draw your signature by hand to stamp on the document."
        >
          <div className="flex-col-gap">
            <SegmentedControl
              options={[
                { value: "type", label: "Type Cursive" },
                { value: "draw", label: "Draw Hand-Signed" },
              ]}
              value={signatureMode}
              onValueChange={(val) => setSignatureMode(val as "type" | "draw")}
              fullWidth
            />

            {signatureMode === "type" ? (
              <div className="pdf-type-sig-wrap">
                <input
                  type="text"
                  value={typedSignature}
                  onChange={(e) => setTypedSignature(e.target.value)}
                  placeholder="Enter your full name"
                  className="pdf-sig-input"
                />
                <div className="pdf-sig-preview-card">
                  <span className="pdf-sig-preview-cursive">
                    {typedSignature || "Signature"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="pdf-draw-sig-wrap">
                <canvas
                  ref={sigCanvasRef}
                  width={420}
                  height={160}
                  className="pdf-sig-draw-canvas"
                  onMouseDown={() => {
                    setIsSigDrawing(true);
                  }}
                  onMouseMove={(e) => {
                    if (!isSigDrawing) return;
                    const ctx = sigCanvasRef.current?.getContext("2d");
                    if (ctx && sigCanvasRef.current) {
                      const rect = sigCanvasRef.current.getBoundingClientRect();
                      ctx.lineWidth = 2.5;
                      ctx.lineCap = "round";
                      ctx.strokeStyle = "#111827";
                      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
                      ctx.stroke();
                    }
                  }}
                  onMouseUp={() => setIsSigDrawing(false)}
                />
                <div className="pdf-sig-draw-actions">
                  <Button variant="ghost" size="sm" onClick={clearSigCanvas}>
                    Clear Drawing
                  </Button>
                </div>
              </div>
            )}

            <div className="pdf-modal-footer-arc">
              <DialogClose asChild>
                <Button variant="secondary" size="md">
                  Cancel
                </Button>
              </DialogClose>
              <Button variant="primary" size="md" onClick={applySignature}>
                Stamp on Document
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Status & Error Toast Notifications */}
      {toasts.length > 0 && (
        <div className="pdf-toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`pdf-toast-item pdf-toast-${toast.tone}`}>
              <span className="pdf-toast-icon" aria-hidden="true">
                {toast.tone === "loading" && (
                  <Loader2 size={16} className="pdf-toast-spinner" />
                )}
                {toast.tone === "success" && <CheckCircle2 size={16} />}
                {toast.tone === "error" && <AlertCircle size={16} />}
                {toast.tone === "info" && <AlertCircle size={16} />}
              </span>
              <span className="pdf-toast-text">{toast.message}</span>
              <button
                type="button"
                className="pdf-toast-close"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
