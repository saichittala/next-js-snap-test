"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import { Progress } from "@/components/arc/progress/progress";
import { ImageCompare } from "@/components/arc/image-compare/image-compare";
import { Slider } from "@/components/arc/slider/slider";
import { callAiApi } from "@/lib/ai-client";
import { enhanceImageClient } from "@/lib/client-ai-engine";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";

interface EnhancementMode {
  id: string;
  name: string;
  desc: string;
  modeKey: string;
  scale: number;
}

const MODES: EnhancementMode[] = [
  { id: "full", name: "AI Enhancer", desc: "Full studio-grade restoration", modeKey: "full", scale: 2 },
  { id: "face", name: "Face Restore", desc: "Eyes, lips & natural skin", modeKey: "face", scale: 1 },
  { id: "upscale_2x", name: "2× Upscale", desc: "Double resolution", modeKey: "upscale", scale: 2 },
  { id: "upscale_4x", name: "4× Upscale", desc: "Quadruple ultra-res", modeKey: "upscale", scale: 4 },
  { id: "old_photo", name: "Old Photo", desc: "Scratches & faded colors", modeKey: "old_photo", scale: 2 },
  { id: "denoise", name: "Denoise", desc: "ISO & sensor noise removal", modeKey: "denoise", scale: 1 },
  { id: "deblur", name: "Deblur", desc: "Sharpen motion & defocus", modeKey: "deblur", scale: 1 },
];

interface EnhanceClientProps {
  embedded?: boolean;
}

export default function EnhanceClient({ embedded = false }: EnhanceClientProps) {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedMode, setSelectedMode] = useState<EnhancementMode>(MODES[0]);
  const [strength, setStrength] = useState<number>(100);
  const [faceFidelity, setFaceFidelity] = useState<number>(85);
  const [origDimensions, setOrigDimensions] = useState<{ w: number; h: number } | null>(null);
  const [newDimensions, setNewDimensions] = useState<{ w: number; h: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (resultUrl && resultUrl.startsWith("blob:")) URL.revokeObjectURL(resultUrl);
    };
  }, [originalUrl, resultUrl]);

  const processSelectedFile = useCallback((selectedFile: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
      setErrorMessage("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    setFile(selectedFile);
    setErrorMessage(null);
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    const objUrl = URL.createObjectURL(selectedFile);
    setOriginalUrl(objUrl);
    setResultUrl(null);

    // Read natural dimensions
    const img = new window.Image();
    img.onload = () => {
      setOrigDimensions({ w: img.width, h: img.height });
      setNewDimensions({ w: img.width * selectedMode.scale, h: img.height * selectedMode.scale });
    };
    img.src = objUrl;

    runEnhance(selectedFile, selectedMode, strength / 100, faceFidelity / 100);
  }, [faceFidelity, originalUrl, selectedMode, strength]);

  useEffect(() => {
    consumeWorkflowImages("enhance").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        processSelectedFile(res.files[0]);
      }
    });
  }, [processSelectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const runEnhance = async (
    targetFile: File,
    mode: EnhancementMode,
    strengthVal: number,
    fidelityVal: number
  ) => {
    setIsProcessing(true);
    setErrorMessage(null);
    setProgress(20);
    setStatusMessage("Enhancing photo...");

    const ticker = setInterval(() => {
      setProgress((prev) => {
        if (prev < 45) return prev + 12;
        if (prev < 75) return prev + 6;
        if (prev < 90) return prev + 2;
        return prev;
      });
    }, 350);

    try {
      const formData = new FormData();
      formData.append("file", targetFile);
      formData.append("mode", mode.modeKey);
      formData.append("scale", String(mode.scale));
      formData.append("strength", String(strengthVal));
      formData.append("face_fidelity", String(fidelityVal));
      formData.append("async_mode", "false");

      let resData: { url: string; width: number; height: number } | null = null;
      let finalUrl = "";

      // Try fast local/server accelerated engine first
      try {
        const res = await callAiApi<{ url: string; width: number; height: number }>(
          "/api/v1/enhance",
          {
            method: "POST",
            body: formData,
          }
        );
        if (res.ok && res.data) {
          resData = res.data;
          finalUrl = `${res.baseUrl}${res.data.url}`;
        }
      } catch (backendErr) {
        console.warn("Backend unavailable, falling back to in-browser AI engine:", backendErr);
      }

      // If backend is unreachable or on a restricted device (e.g. mobile, HTTPS preview, offline)
      if (!resData || !finalUrl) {
        setStatusMessage("Refining details...");
        const clientRes = await enhanceImageClient(
          targetFile,
          mode.modeKey,
          mode.scale,
          strengthVal,
          fidelityVal
        );
        resData = clientRes;
        finalUrl = clientRes.url;
      }

      clearInterval(ticker);
      setProgress(100);
      setStatusMessage("Complete");
      setResultUrl(finalUrl);
      fetch(finalUrl)
        .then((r) => r.blob())
        .then((b) => setResultBlob(b))
        .catch(() => { });
      setNewDimensions({ w: resData.width, h: resData.height });
    } catch (err: unknown) {
      clearInterval(ticker);
      console.warn("AI enhancement error, using client fallback:", err);
      try {
        const clientRes = await enhanceImageClient(
          targetFile,
          mode.modeKey,
          mode.scale,
          strengthVal,
          fidelityVal
        );
        setProgress(100);
        setStatusMessage("Complete");
        setResultUrl(clientRes.url);
        fetch(clientRes.url)
          .then((r) => r.blob())
          .then((b) => setResultBlob(b))
          .catch(() => { });
        setNewDimensions({ w: clientRes.width, h: clientRes.height });
      } catch {
        setErrorMessage("Could not process photo on this device.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!resultUrl) return;
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      saveAs(blob, `snapimg-enhanced-${Date.now()}.png`);
    } catch {
      const a = document.createElement("a");
      a.href = resultUrl;
      a.download = `snapimg-enhanced-${Date.now()}.png`;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className={embedded ? "tool-embedded-wrapper" : "tool-workspace"}>
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for AI enhancement"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {errorMessage && !originalUrl && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!originalUrl ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            setIsDragging(false);
            handleDrop(e);
          }}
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
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp"
            hidden
          />
          <div className="dropzone-icon-box">
            <Sparkles width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select a portrait or photo to enhance</h3>
          <p className="dropzone-hint">Supports JPG, PNG, and WebP (up to 30MB)</p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          {/* Visual Preview */}
          <div className="tool-main-panel">
            {resultUrl ? (
              <ImageCompare
                before={
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={originalUrl} alt="Original Photo" />
                }
                after={
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={resultUrl} alt="Enhanced Photo" />
                }
                labels={["Before", "Enhanced"]}
                defaultPosition={50}
                aspectRatio={origDimensions ? `${origDimensions.w} / ${origDimensions.h}` : "4 / 3"}
              />
            ) : (
              <div className="slider-comparison-container">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={originalUrl} alt="Original" className="slider-image" />
                {isProcessing && (
                  <div className="processing-overlay">
                    <div className="ai-scan-beam" />
                    <div className="ai-icon-anim-box">
                      <Sparkles className="ai-icon-sparkle" size={26} />
                    </div>
                    <h4 className="ai-processing-header">{statusMessage || "Enhancing photo..."}</h4>
                    <span className="ai-processing-subtext">{progress}% complete</span>
                    <div className="progress-bar-container">
                      <Progress value={progress} max={100} />
                    </div>
                  </div>
                )}
                {!isProcessing && errorMessage && (
                  <div className="ai-error-overlay">
                    <AlertCircle width={36} height={36} className="text-danger" />
                    <h4 className="ai-error-title">Enhancement Failed</h4>
                    <p className="ai-error-desc">{errorMessage}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        file && runEnhance(file, selectedMode, strength / 100, faceFidelity / 100)
                      }
                    >
                      <RefreshCw width={14} height={14} className="notice-icon" />
                      Retry Enhancement
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Resolution indicator badge */}
            {origDimensions && newDimensions && (
              <div className="ai-dimensions-badge-row">
                <Badge tone="neutral" size="sm" pill>
                  Original: {origDimensions.w} × {origDimensions.h}px
                </Badge>
                <span className="text-secondary">→</span>
                <Badge tone="info" size="sm" pill>
                  {resultUrl ? "Output" : "Target"}: {newDimensions.w} × {newDimensions.h}px ({selectedMode.scale}×)
                </Badge>
              </div>
            )}
          </div>

          {/* Right Sidebar: Controls & Modes */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <span className="ai-mode-header-label">Enhancement Mode</span>
              <div className="ai-mode-selector">
                {MODES.map((mode) => {
                  const isActive = selectedMode.id === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      className={`ai-mode-btn ${isActive ? "ai-mode-btn-active" : ""}`}
                      onClick={() => {
                        setSelectedMode(mode);
                        if (origDimensions) {
                          setNewDimensions({
                            w: origDimensions.w * mode.scale,
                            h: origDimensions.h * mode.scale,
                          });
                        }
                        if (file) {
                          runEnhance(file, mode, strength / 100, faceFidelity / 100);
                        }
                      }}
                    >
                      <span className="ai-mode-title">{mode.name}</span>
                      <span className="ai-mode-desc">{mode.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fine-Tuning Controls using first-party UI ARC Slider */}
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Restoration Tuning</h3>
              <div className="sidebar-controls-stack">
                <div className="ai-slider-group">
                  <Slider
                    label="Enhancement Strength"
                    value={strength}
                    min={10}
                    max={100}
                    step={1}
                    showValue
                    format={(v: number) => `${v}%`}
                    onValueChange={(val: number) => {
                      setStrength(val);
                    }}
                  />
                </div>

                <div className="ai-slider-group">
                  <Slider
                    label="Face Identity Fidelity"
                    value={faceFidelity}
                    min={10}
                    max={100}
                    step={1}
                    showValue
                    format={(v: number) => `${v}%`}
                    onValueChange={(val: number) => {
                      setFaceFidelity(val);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Actions</h3>
              <div className="sidebar-actions-group">
                {resultUrl ? (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    onClick={handleDownload}
                  >
                    Download Enhanced Image
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    disabled={isProcessing}
                    loading={isProcessing}
                    onClick={() =>
                      file && runEnhance(file, selectedMode, strength / 100, faceFidelity / 100)
                    }
                  >
                    {isProcessing ? "Processing..." : "Enhance Photo"}
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="md"
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setOriginalUrl(null);
                    setResultUrl(null);
                    setErrorMessage(null);
                  }}
                >
                  Upload Another
                </Button>
              </div>
            </div>

            {resultUrl && (
              <NextActionsPanel
                files={
                  resultBlob
                    ? [{ blob: resultBlob, name: `enhanced-${file?.name || "image"}.png` }]
                    : file
                      ? [file]
                      : []
                }
                sourceTool="enhance"
                sourceToolLabel="AI Photo Enhancer"
                primaryActionKey="compress"
                secondaryActionKeys={["webp", "resize", "crop", "removebg"]}
                originalBytes={file?.size}
                processedBytes={resultBlob?.size}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
