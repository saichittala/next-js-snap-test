"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import {
  UploadCloud,
  Download,
  Trash2,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Slider } from "@/components/arc/slider/slider";
import { Accordion } from "@/components/arc/accordion/accordion";
import { Progress } from "@/components/arc/progress/progress";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { vectorizeImage, VectorizeOptions } from "@/lib/vectorizer-engine";

type VectorPreset = "logo" | "illustration" | "silhouette";
type TraceStyle = "color" | "monochrome";

const PRESET_CONFIGS: Record<
  VectorPreset,
  {
    mode: TraceStyle;
    colors: number;
    cornerThreshold: number;
    curveFitting: number;
    noiseFilter: number;
  }
> = {
  logo: {
    mode: "color",
    colors: 8,
    cornerThreshold: 9,
    curveFitting: 0.6,
    noiseFilter: 4,
  },
  illustration: {
    mode: "color",
    colors: 24,
    cornerThreshold: 4,
    curveFitting: 1.0,
    noiseFilter: 2,
  },
  silhouette: {
    mode: "monochrome",
    colors: 2,
    cornerThreshold: 8,
    curveFitting: 0.8,
    noiseFilter: 2,
  },
};

export default function ImageToSvgClient() {
  const [file, setFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [svgOutput, setSvgOutput] = useState<string | null>(null);
  const [svgPreviewUrl, setSvgPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"vector" | "original">("vector");

  const [preset, setPreset] = useState<VectorPreset>("logo");
  const [mode, setMode] = useState<TraceStyle>("color");
  const [colors, setColors] = useState<number>(8);
  const [cornerThreshold, setCornerThreshold] = useState<number>(9);
  const [curveFitting, setCurveFitting] = useState<number>(0.6);
  const [noiseFilter, setNoiseFilter] = useState<number>(4);

  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [tracedDimensions, setTracedDimensions] = useState<{
    width: number;
    height: number;
    wasDownscaled: boolean;
  }>({ width: 0, height: 0, wasDownscaled: false });
  const [svgStats, setSvgStats] = useState<{ sizeKb: number; pathCount: number }>({
    sizeKb: 0,
    pathCount: 0,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeImgRef = useRef<HTMLImageElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const imageSrcRef = useRef<string | null>(null);
  const svgPreviewUrlRef = useRef<string | null>(null);

  imageSrcRef.current = imageSrc;
  svgPreviewUrlRef.current = svgPreviewUrl;

  const cancelActiveTrace = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelActiveTrace();
      if (imageSrcRef.current) URL.revokeObjectURL(imageSrcRef.current);
      if (svgPreviewUrlRef.current) URL.revokeObjectURL(svgPreviewUrlRef.current);
    };
  }, [cancelActiveTrace]);

  const runVectorization = useCallback(
    async (img: HTMLImageElement, options: Partial<VectorizeOptions>) => {
      cancelActiveTrace();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsProcessing(true);
      setProgress(12);
      setErrorMessage(null);

      const ticker = setInterval(() => {
        setProgress((prev) => (prev < 88 ? prev + 6 : prev));
      }, 220);

      try {
        const result = await vectorizeImage(img, options, controller.signal);
        if (controller.signal.aborted) return;

        const nextSvgUrl = URL.createObjectURL(
          new Blob([result.svg], { type: "image/svg+xml;charset=utf-8" })
        );

        if (svgPreviewUrlRef.current) {
          URL.revokeObjectURL(svgPreviewUrlRef.current);
        }

        setProgress(100);
        setSvgOutput(result.svg);
        setSvgPreviewUrl(nextSvgUrl);
        setSvgStats({
          sizeKb: result.sizeKb,
          pathCount: result.pathCount,
        });
        setTracedDimensions({
          width: result.tracedWidth,
          height: result.tracedHeight,
          wasDownscaled: result.wasDownscaled,
        });
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        console.error("Vectorization error:", err);
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not vectorize this image. Try another image or adjust Curve Simplification."
        );
      } finally {
        clearInterval(ticker);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setIsProcessing(false);
        }
      }
    },
    [cancelActiveTrace]
  );

  const handleSelectPreset = (nextPreset: VectorPreset) => {
    const cfg = PRESET_CONFIGS[nextPreset];
    setPreset(nextPreset);
    setMode(cfg.mode);
    setColors(cfg.colors);
    setCornerThreshold(cfg.cornerThreshold);
    setCurveFitting(cfg.curveFitting);
    setNoiseFilter(cfg.noiseFilter);

    if (activeImgRef.current) {
      runVectorization(activeImgRef.current, {
        ...cfg,
        strokeWidth: 0,
        blurRadius: 0,
        viewBox: true,
      });
    }
  };

  const handleStyleChange = (nextStyle: TraceStyle) => {
    setMode(nextStyle);
    if (activeImgRef.current) {
      runVectorization(activeImgRef.current, {
        mode: nextStyle,
        colors: nextStyle === "monochrome" ? 2 : colors,
        cornerThreshold,
        curveFitting,
        noiseFilter,
        strokeWidth: 0,
        blurRadius: 0,
        viewBox: true,
      });
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    const isRasterImage =
      selectedFile.type.startsWith("image/") &&
      selectedFile.type !== "image/svg+xml" &&
      !selectedFile.name.toLowerCase().endsWith(".svg");

    if (!isRasterImage) {
      setErrorMessage(
        "Please upload a raster image (PNG, JPG, WebP, GIF, or BMP). SVG files are already vector graphics."
      );
      return;
    }

    cancelActiveTrace();
    setErrorMessage(null);
    if (imageSrcRef.current) URL.revokeObjectURL(imageSrcRef.current);
    if (svgPreviewUrlRef.current) URL.revokeObjectURL(svgPreviewUrlRef.current);

    const url = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setImageSrc(url);
    setSvgOutput(null);
    setSvgPreviewUrl(null);
    setViewMode("vector");

    const img = new Image();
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
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setImageSrc(null);
      setFile(null);
      activeImgRef.current = null;
      setErrorMessage(
        "Could not decode this image file. It may be corrupted or use an unsupported codec."
      );
    };
    img.src = url;
  };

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
    const baseName = file ? file.name.replace(/\.[^/.]+$/, "") : "vector";
    saveAs(blob, `${baseName}-vectorized.svg`);
  };

  const handleCopySvg = async () => {
    if (!svgOutput) return;
    try {
      await navigator.clipboard.writeText(svgOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage("Clipboard access was denied. Use Download Vector SVG instead.");
    }
  };

  const handleReset = () => {
    cancelActiveTrace();
    if (imageSrcRef.current) URL.revokeObjectURL(imageSrcRef.current);
    if (svgPreviewUrlRef.current) URL.revokeObjectURL(svgPreviewUrlRef.current);
    setFile(null);
    setImageSrc(null);
    setSvgOutput(null);
    setSvgPreviewUrl(null);
    setIsProcessing(false);
    setErrorMessage(null);
    setDimensions({ width: 0, height: 0 });
    setTracedDimensions({ width: 0, height: 0, wasDownscaled: false });
    activeImgRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const svgHandoffFiles =
    svgOutput && file
      ? [
          {
            blob: new Blob([svgOutput], { type: "image/svg+xml;charset=utf-8" }),
            name: `${file.name.replace(/\.[^/.]+$/, "")}-vectorized.svg`,
          },
        ]
      : [];

  return (
    <div className="tool-workspace">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
        hidden
        onChange={(e) => {
          if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
          e.target.value = "";
        }}
      />

      {errorMessage && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!file ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
          }}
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
          <h3 className="dropzone-heading">Drop an image to vectorize</h3>
          <p className="dropzone-hint">
            Supports PNG, JPG, and WebP
          </p>
          <Button variant="primary" size="md" type="button">
            Choose Image
          </Button>
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Left Preview Stage */}
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <h3>
                    {viewMode === "vector" ? "Vector SVG Preview" : "Original Raster"}
                  </h3>
                  {svgOutput && (
                    <Badge tone="info" size="sm" pill>
                      {svgStats.pathCount} Paths • {svgStats.sizeKb} KB
                    </Badge>
                  )}
                </div>
                <div className="flex-align-gap-sm">
                  <SegmentedControl
                    value={viewMode}
                    onValueChange={(val) => setViewMode(val as "vector" | "original")}
                    options={[
                      { value: "vector", label: "Vector" },
                      { value: "original", label: "Original" },
                    ]}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    onClick={handleReset}
                    aria-label="Remove image and reset"
                  >
                    <Trash2 size={14} className="notice-icon" /> Reset
                  </Button>
                </div>
              </div>

              <div className="checkerboard-bg tool-preview-stage relative-box">
                {isProcessing && (
                  <div className="processing-overlay">
                    <div className="ai-icon-anim-box">
                      <Sparkles className="ai-icon-sparkle" size={24} />
                    </div>
                    <h4 className="ai-processing-header">Tracing vector curves…</h4>
                    <span className="ai-processing-subtext">
                      Converting raster image into scalable SVG paths
                    </span>
                    <div className="progress-bar-container">
                      <Progress value={progress} max={100} label="Tracing progress" showValue />
                    </div>
                  </div>
                )}

                {viewMode === "vector" && svgPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={svgPreviewUrl}
                    alt="Vectorized SVG preview"
                    className="tool-preview-img"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageSrc || ""}
                    alt="Original uploaded image"
                    className="tool-preview-img"
                  />
                )}
              </div>

              <div className="metadata-strip-box">
                <div className="metadata-row">
                  <span className="metadata-label">Original File</span>
                  <span className="metadata-value truncate-text">{file.name}</span>
                </div>
                <div className="metadata-row">
                  <span className="metadata-label">Input Dimensions</span>
                  <span className="metadata-value">
                    {dimensions.width} × {dimensions.height} px
                  </span>
                </div>
                {tracedDimensions.wasDownscaled && (
                  <div className="metadata-row">
                    <span className="metadata-label">Tracing Canvas</span>
                    <Badge tone="neutral" size="sm" pill>
                      Smart-scaled to {tracedDimensions.width} × {tracedDimensions.height} px
                    </Badge>
                  </div>
                )}
                {svgOutput && (
                  <div className="metadata-row">
                    <span className="metadata-label">Output Format</span>
                    <Badge tone="success" size="sm" pill>
                      Scalable SVG 1.1
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar Controls */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <div className="flex-row-between">
                <h3 className="sidebar-card-title">Vector Settings</h3>
                <Badge tone="neutral" size="sm" pill>
                  {mode === "color" ? `${colors} Colors` : "Silhouette"}
                </Badge>
              </div>

              <div className="flex-col-gap">
                <label className="form-label">Smart Preset</label>
                <SegmentedControl
                  value={preset}
                  onValueChange={(val) => handleSelectPreset(val as VectorPreset)}
                  fullWidth
                  options={[
                    { value: "logo", label: "Logo" },
                    { value: "illustration", label: "Art" },
                    { value: "silhouette", label: "B&W" },
                  ]}
                />
              </div>

              <div className="flex-col-gap">
                <label className="form-label">Trace Style</label>
                <SegmentedControl
                  value={mode}
                  onValueChange={(val) => handleStyleChange(val as TraceStyle)}
                  fullWidth
                  options={[
                    { value: "color", label: "Color Palette" },
                    { value: "monochrome", label: "Silhouette" },
                  ]}
                />
              </div>

              <Accordion
                size="md"
                defaultOpen={-1}
                items={[
                  {
                    title: "Advanced Curve & Edge Settings",
                    content: (
                      <div className="flex-col-gap-md">
                        {mode === "color" && (
                          <div className="flex-col-gap">
                            <Slider
                              label="Color Layers"
                              value={colors}
                              onValueChange={(val) =>
                                setColors(typeof val === "number" ? val : val[0])
                              }
                              min={2}
                              max={48}
                              step={2}
                              showValue
                              format={(v) => `${v} colors`}
                            />
                            <p className="text-secondary text-sm">
                              More colors preserve shading; fewer colors produce flat vector art.
                            </p>
                          </div>
                        )}

                        <div className="flex-col-gap">
                          <Slider
                            label="Corner Sharpness"
                            value={cornerThreshold}
                            onValueChange={(val) =>
                              setCornerThreshold(typeof val === "number" ? val : val[0])
                            }
                            min={0}
                            max={10}
                            step={1}
                            showValue
                            format={(v) => `${v}/10`}
                          />
                          <p className="text-secondary text-sm">
                            Higher keeps sharp corners; 0 smooths curves organically.
                          </p>
                        </div>

                        <div className="flex-col-gap">
                          <Slider
                            label="Curve Simplification"
                            value={curveFitting}
                            onValueChange={(val) =>
                              setCurveFitting(typeof val === "number" ? val : val[0])
                            }
                            min={0.2}
                            max={3.0}
                            step={0.2}
                            showValue
                            format={(v) => v.toFixed(1)}
                          />
                        </div>

                        <div className="flex-col-gap">
                          <Slider
                            label="Noise Despeckle"
                            value={noiseFilter}
                            onValueChange={(val) =>
                              setNoiseFilter(typeof val === "number" ? val : val[0])
                            }
                            min={0}
                            max={25}
                            step={1}
                            showValue
                            format={(v) => `${v} px`}
                          />
                        </div>

                        <Button
                          variant="secondary"
                          size="md"
                          type="button"
                          onClick={handleApplySettings}
                          loading={isProcessing}
                          disabled={isProcessing}
                          className="w-full"
                        >
                          <RefreshCw size={15} />
                          Apply Custom Settings
                        </Button>
                      </div>
                    ),
                  },
                ]}
              />
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Export SVG</h3>
              <div className="sidebar-actions-group">
                <Button
                  variant="primary"
                  size="lg"
                  type="button"
                  onClick={handleDownload}
                  disabled={!svgOutput || isProcessing}
                >
                  <Download size={16} />
                  Download Vector SVG
                </Button>

                <Button
                  variant="secondary"
                  size="md"
                  type="button"
                  onClick={handleCopySvg}
                  disabled={!svgOutput || isProcessing}
                >
                  {copied ? (
                    <Check size={16} className="text-success" />
                  ) : (
                    <Copy size={16} />
                  )}
                  {copied ? "SVG Code Copied!" : "Copy Raw SVG Code"}
                </Button>
              </div>
            </div>

            {svgHandoffFiles.length > 0 && (
              <NextActionsPanel
                files={svgHandoffFiles}
                sourceTool="imagetosvg"
                sourceToolLabel="Image to SVG Converter"
                primaryActionKey="compress"
                secondaryActionKeys={["webp", "png", "base64"]}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
