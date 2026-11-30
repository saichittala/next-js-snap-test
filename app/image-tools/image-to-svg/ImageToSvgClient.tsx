"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { 
  Upload, 
  Download, 
  Trash2, 
  Copy, 
  Check, 
  RefreshCw, 
  Sparkles, 
  Sliders, 
  Layers, 
  Eye,
  ChevronDown,
  ChevronUp,
  Settings2,
  Wand2
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { vectorizeImage, VectorizeOptions } from "@/lib/vectorizer-engine";
import styles from "./ImageToSvg.module.css";

export default function ImageToSvgClient() {
  const [file, setFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [svgOutput, setSvgOutput] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"vector" | "original">("vector");

  // Presets & Active mode
  const [preset, setPreset] = useState<"logo" | "illustration" | "silhouette">("logo");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Vectorizer settings
  const [mode, setMode] = useState<"color" | "monochrome">("color");
  const [colors, setColors] = useState<number>(16);
  const [cornerThreshold, setCornerThreshold] = useState<number>(8); // Sharp 8/10 for logos
  const [curveFitting, setCurveFitting] = useState<number>(0.8);     // High precision curves
  const [noiseFilter, setNoiseFilter] = useState<number>(2);

  // Metadata
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const [svgStats, setSvgStats] = useState<{ sizeKb: number; pathCount: number }>({ sizeKb: 0, pathCount: 0 });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeImgRef = useRef<HTMLImageElement | null>(null);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
    };
  }, [imageSrc]);

  // Apply predefined preset
  const handleSelectPreset = (p: "logo" | "illustration" | "silhouette") => {
    setPreset(p);
    let nextMode: "color" | "monochrome" = "color";
    let nextColors = 16;
    let nextCorner = 8;
    let nextCurve = 0.8;
    let nextNoise = 2;

    if (p === "logo") {
      nextMode = "color";
      nextColors = 8;
      nextCorner = 9; // Ultra-sharp orthogonal corners
      nextCurve = 0.6; // High fidelity sub-pixel Bézier curves
      nextNoise = 4;
    } else if (p === "illustration") {
      nextMode = "color";
      nextColors = 24;
      nextCorner = 4; // Smooth organic corners
      nextCurve = 1.0;
      nextNoise = 2;
    } else if (p === "silhouette") {
      nextMode = "monochrome";
      nextColors = 2;
      nextCorner = 8;
      nextCurve = 0.8;
      nextNoise = 2;
    }

    setMode(nextMode);
    setColors(nextColors);
    setCornerThreshold(nextCorner);
    setCurveFitting(nextCurve);
    setNoiseFilter(nextNoise);

    if (activeImgRef.current) {
      runVectorization(activeImgRef.current, {
        mode: nextMode,
        colors: nextColors,
        cornerThreshold: nextCorner,
        curveFitting: nextCurve,
        noiseFilter: nextNoise,
        strokeWidth: 0,
        blurRadius: 0,
        viewBox: true,
      });
    }
  };

  // Handle image upload
  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.type.startsWith("image/")) return;
    if (imageSrc) URL.revokeObjectURL(imageSrc);

    const url = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setImageSrc(url);
    setSvgOutput(null);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      activeImgRef.current = img;
      setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      runVectorization(img, {
        mode,
        colors,
        cornerThreshold,
        curveFitting,
        noiseFilter,
        strokeWidth: 0,
        blurRadius: 0,
        viewBox: true,
      });
    };
    img.src = url;
  };

  // Run vectorization engine
  const runVectorization = useCallback(
    async (
      img: HTMLImageElement,
      options: Partial<VectorizeOptions>
    ) => {
      setIsProcessing(true);
      try {
        const svg = await vectorizeImage(img, options);
        setSvgOutput(svg);

        // Calculate size and path count
        const bytes = new Blob([svg], { type: "image/svg+xml" }).size;
        const matches = svg.match(/<path/g);
        setSvgStats({
          sizeKb: Math.round((bytes / 1024) * 10) / 10,
          pathCount: matches ? matches.length : 0,
        });
      } catch (err) {
        console.error("Vectorization error:", err);
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  // Trigger re-vectorization when settings change
  const handleApplySettings = () => {
    if (!activeImgRef.current) return;
    runVectorization(activeImgRef.current, {
      mode,
      colors,
      cornerThreshold,
      curveFitting,
      noiseFilter,
      strokeWidth: 0,
      blurRadius: 0,
      viewBox: true,
    });
  };

  const handleDownload = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: "image/svg+xml;charset=utf-8" });
    const originalName = file ? file.name.substring(0, file.name.lastIndexOf(".")) : "vector";
    saveAs(blob, `${originalName}-vectorized.svg`);
  };

  const handleCopySvg = async () => {
    if (!svgOutput) return;
    await navigator.clipboard.writeText(svgOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setFile(null);
    setImageSrc(null);
    setSvgOutput(null);
    activeImgRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Image to SVG Converter</h1>
        <p className={styles.subtitle}>
          Vectorize raster PNG, JPG, and WebP images into clean, scalable SVG paths with ultra-smooth Bézier curves and sharp corner preservation.
        </p>
        <div className={styles.badgesRow}>
          <Badge tone="info">100% In-Browser Privacy</Badge>
          <Badge outline>Sub-Pixel Curve Fitting</Badge>
          <Badge outline>Color & Silhouette Layers</Badge>
        </div>
      </div>

      {/* Main workspace */}
      {!file ? (
        <div
          className={styles.uploadZone}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
            }}
          />
          <div className={styles.uploadIconWrap}>
            <Upload size={28} />
          </div>
          <div>
            <div className={styles.uploadTextPrimary}>Drop an image here or click to browse</div>
            <div className={styles.uploadTextSecondary}>Supports PNG, JPG, WebP (Logos, icons, illustrations, photos)</div>
          </div>
          <Button variant="primary">
            Choose Image
          </Button>
        </div>
      ) : (
        <div className={styles.editorGrid}>
          {/* Preview Viewport */}
          <div className={styles.previewPanel}>
            <div className={styles.previewHeader}>
              <div className={styles.previewTitleGroup}>
                <span className={styles.previewTitle}>
                  {viewMode === "vector" ? "Vector SVG Preview" : "Original Raster"}
                </span>
                {svgOutput && (
                  <Badge tone="neutral">
                    {svgStats.pathCount} Paths • {svgStats.sizeKb} KB
                  </Badge>
                )}
              </div>
              <div className={styles.previewActions}>
                <Button
                  variant={viewMode === "vector" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setViewMode("vector")}
                >
                  <Sparkles size={14} className="mr-1.5" />
                  Vector
                </Button>
                <Button
                  variant={viewMode === "original" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setViewMode("original")}
                >
                  <Eye size={14} className="mr-1.5" />
                  Original
                </Button>
                <Button variant="ghost" size="sm" onClick={handleReset} title="Remove image">
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>

            <div className={styles.viewportContainer}>
              {isProcessing && (
                <div className="absolute inset-0 bg-white/70 dark:bg-black/70 flex flex-col items-center justify-center z-10 gap-2 backdrop-blur-sm">
                  <RefreshCw className="animate-spin text-primary" size={28} />
                  <span className="text-sm font-medium text-foreground">Fitting curves & tracing paths...</span>
                </div>
              )}

              {viewMode === "vector" && svgOutput ? (
                <div
                  className={styles.previewSvgWrap}
                  dangerouslySetInnerHTML={{ __html: svgOutput }}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageSrc || ""}
                  alt="Original"
                  className={styles.previewImage}
                />
              )}
            </div>

            {/* Quick stats footer */}
            <div className={styles.metaInfoCard}>
              <div className={styles.metaInfoRow}>
                <span>Input Dimensions:</span>
                <span className={styles.metaInfoValue}>{dimensions.width} × {dimensions.height} px</span>
              </div>
              <div className={styles.metaInfoRow}>
                <span>Original File:</span>
                <span className={styles.metaInfoValue}>{file.name}</span>
              </div>
              {svgOutput && (
                <div className={styles.metaInfoRow}>
                  <span>Vector Quality:</span>
                  <span className={styles.metaInfoValue}>Lossless Scalable Vector</span>
                </div>
              )}
            </div>
          </div>

          {/* Settings & Adjustment Sidebar */}
          <div className={styles.settingsPanel}>
            <div className={styles.settingsHeader}>
              <div className="flex items-center gap-2">
                <Sliders size={17} />
                <span className={styles.settingsTitle}>Vector Settings</span>
              </div>
              <Badge outline>
                {mode === "color" ? `${colors} Colors` : "Silhouette"}
              </Badge>
            </div>

            {/* Quick Presets */}
            <div className={styles.controlGroup}>
              <div className={styles.controlLabelRow}>
                <label className={styles.controlLabel}>Smart Presets</label>
                <Wand2 size={13} className="text-muted-foreground" />
              </div>
              <div className={styles.presetGrid}>
                <button
                  type="button"
                  className={`${styles.presetBtn} ${preset === "logo" ? styles.active : ""}`}
                  onClick={() => handleSelectPreset("logo")}
                >
                  <span>Logo & Icon</span>
                  <span className="text-[10px] text-muted-foreground">Sharp corners</span>
                </button>
                <button
                  type="button"
                  className={`${styles.presetBtn} ${preset === "illustration" ? styles.active : ""}`}
                  onClick={() => handleSelectPreset("illustration")}
                >
                  <span>Illustration</span>
                  <span className="text-[10px] text-muted-foreground">Smooth curves</span>
                </button>
                <button
                  type="button"
                  className={`${styles.presetBtn} ${preset === "silhouette" ? styles.active : ""}`}
                  onClick={() => handleSelectPreset("silhouette")}
                >
                  <span>Silhouette</span>
                  <span className="text-[10px] text-muted-foreground">Laser / B&W</span>
                </button>
              </div>
            </div>

            {/* Primary Mode Toggle */}
            <div className={styles.controlGroup}>
              <label className={styles.controlLabel}>Trace Style</label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={mode === "color" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setMode("color");
                    if (activeImgRef.current) {
                      runVectorization(activeImgRef.current, {
                        mode: "color",
                        colors,
                        cornerThreshold,
                        curveFitting,
                        noiseFilter,
                        strokeWidth: 0,
                        blurRadius: 0,
                        viewBox: true,
                      });
                    }
                  }}
                >
                  <Layers size={14} className="mr-1.5" />
                  Color Palette
                </Button>
                <Button
                  variant={mode === "monochrome" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setMode("monochrome");
                    if (activeImgRef.current) {
                      runVectorization(activeImgRef.current, {
                        mode: "monochrome",
                        colors: 2,
                        cornerThreshold,
                        curveFitting,
                        noiseFilter,
                        strokeWidth: 0,
                        blurRadius: 0,
                        viewBox: true,
                      });
                    }
                  }}
                >
                  Silhouette
                </Button>
              </div>
            </div>

            {/* Collapsible Advanced Settings Panel */}
            <div className={styles.collapseBox}>
              <button
                type="button"
                className={styles.collapseTrigger}
                onClick={() => setShowAdvanced(!showAdvanced)}
                aria-expanded={showAdvanced}
              >
                <div className="flex items-center gap-1.5">
                  <Settings2 size={14} />
                  <span>Advanced Curve & Edge Settings</span>
                </div>
                {showAdvanced ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {showAdvanced && (
                <div className={styles.collapseContent}>
                  {/* Color count (if color mode) */}
                  {mode === "color" && (
                    <div className={styles.controlGroup}>
                      <div className={styles.controlLabelRow}>
                        <label className={styles.controlLabel}>Color Layers</label>
                        <span className={styles.controlValue}>{colors} colors</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="48"
                        step="2"
                        value={colors}
                        onChange={(e) => setColors(parseInt(e.target.value, 10))}
                        className="w-full accent-primary cursor-pointer"
                      />
                      <span className={styles.controlHelp}>Higher values preserve shading; lower values produce flat posterized vector art.</span>
                    </div>
                  )}

                  {/* Corner Smoothness / Threshold */}
                  <div className={styles.controlGroup}>
                    <div className={styles.controlLabelRow}>
                      <label className={styles.controlLabel}>Corner Sharpness</label>
                      <span className={styles.controlValue}>{cornerThreshold}/10</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="1"
                      value={cornerThreshold}
                      onChange={(e) => setCornerThreshold(parseInt(e.target.value, 10))}
                      className="w-full accent-primary cursor-pointer"
                    />
                    <span className={styles.controlHelp}>10 keeps sharp orthogonal corners; 0 smooths all corners into organic curves.</span>
                  </div>

                  {/* Curve Simplification / Fitting */}
                  <div className={styles.controlGroup}>
                    <div className={styles.controlLabelRow}>
                      <label className={styles.controlLabel}>Curve Simplification</label>
                      <span className={styles.controlValue}>{curveFitting.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="3.0"
                      step="0.2"
                      value={curveFitting}
                      onChange={(e) => setCurveFitting(parseFloat(e.target.value))}
                      className="w-full accent-primary cursor-pointer"
                    />
                    <span className={styles.controlHelp}>Smaller values retain micro-curves; higher values produce smoother simplified paths.</span>
                  </div>

                  {/* Noise Despeckle Filter */}
                  <div className={styles.controlGroup}>
                    <div className={styles.controlLabelRow}>
                      <label className={styles.controlLabel}>Noise Despeckle</label>
                      <span className={styles.controlValue}>{noiseFilter} px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="25"
                      step="1"
                      value={noiseFilter}
                      onChange={(e) => setNoiseFilter(parseInt(e.target.value, 10))}
                      className="w-full accent-primary cursor-pointer"
                    />
                    <span className={styles.controlHelp}>Ignores tiny pixel artifacts below this threshold.</span>
                  </div>

                  {/* Re-trace Action */}
                  <Button
                    variant="secondary"
                    onClick={handleApplySettings}
                    disabled={isProcessing}
                    className="w-full"
                  >
                    <RefreshCw size={15} className={`mr-2 ${isProcessing ? "animate-spin" : ""}`} />
                    Apply Custom Settings
                  </Button>
                </div>
              )}
            </div>

            {/* Export Actions */}
            <div className={styles.actionStack}>
              <Button
                variant="primary"
                onClick={handleDownload}
                disabled={!svgOutput || isProcessing}
                className="w-full"
              >
                <Download size={16} className="mr-2" />
                Download Vector SVG
              </Button>

              <Button
                variant="secondary"
                onClick={handleCopySvg}
                disabled={!svgOutput || isProcessing}
                className="w-full"
              >
                {copied ? <Check size={16} className="mr-2 text-green-500" /> : <Copy size={16} className="mr-2" />}
                {copied ? "SVG Code Copied!" : "Copy Raw SVG Code"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Next Actions recommendation */}
      {svgOutput && file && (
        <NextActionsPanel
          files={[file]}
          sourceTool="imagetosvg"
          sourceToolLabel="Image to SVG Converter"
          primaryActionKey="compress"
          secondaryActionKeys={["webp", "png", "base64"]}
        />
      )}
    </div>
  );
}
