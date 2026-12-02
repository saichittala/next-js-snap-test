"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { saveAs } from "file-saver";
import { Eraser, AlertCircle, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { ImageCompare } from "@/components/arc/image-compare/image-compare";
import { callAiApi } from "@/lib/ai-client";
import { removeBackgroundClient } from "@/lib/client-ai-engine";
import { consumeWorkflowImages } from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";

interface RemoveBgClientProps {
  embedded?: boolean;
}

export default function RemoveBgClient({ embedded = false }: RemoveBgClientProps) {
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
  const [bgColor, setBgColor] = useState<string>("transparent");
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [refineEdges] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (resultUrl && resultUrl.startsWith("blob:")) URL.revokeObjectURL(resultUrl);
    };
  }, [originalUrl, resultUrl]);

  const runBackgroundRemoval = useCallback(async (targetFile: File, chosenBg: string) => {
    setIsProcessing(true);
    setErrorMessage(null);
    setProgress(20);
    setStatusMessage("Removing background...");

    // Smooth ticker so user sees live feedback during inference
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
      formData.append("bg_color", chosenBg);
      formData.append("refine_edges", String(refineEdges));
      formData.append("async_mode", "false");

      let resData: { url: string; width: number; height: number } | null = null;
      let finalUrl = "";

      // Try fast local/server accelerated engine first
      try {
        const res = await callAiApi<{ url: string; width: number; height: number }>(
          "/api/v1/remove-bg",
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
        setStatusMessage("Refining cutout...");
        const clientRes = await removeBackgroundClient(targetFile, chosenBg, refineEdges);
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
        .catch(() => {});
    } catch (err: unknown) {
      clearInterval(ticker);
      console.warn("AI background removal error, using client fallback:", err);
      try {
        const clientRes = await removeBackgroundClient(targetFile, chosenBg, refineEdges);
        setProgress(100);
        setStatusMessage("Complete");
        setResultUrl(clientRes.url);
        fetch(clientRes.url)
          .then((r) => r.blob())
          .then((b) => setResultBlob(b))
          .catch(() => {});
      } catch {
        setErrorMessage("Could not process background on this device.");
      }
    } finally {
      setIsProcessing(false);
    }
  }, [refineEdges]);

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

    const img = new window.Image();
    img.onload = () => {
      setDimensions({ w: img.width, h: img.height });
    };
    img.src = objUrl;

    runBackgroundRemoval(selectedFile, bgColor);
  }, [bgColor, originalUrl, runBackgroundRemoval]);

  useEffect(() => {
    consumeWorkflowImages("removebg").then((res) => {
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

  const handleDownload = async () => {
    if (!resultUrl) return;
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      saveAs(blob, `snapimg-nobg-${Date.now()}.png`);
    } catch {
      const a = document.createElement("a");
      a.href = resultUrl;
      a.download = `snapimg-nobg-${Date.now()}.png`;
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
          currentToolActionLabel="Loaded for background removal"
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
            <Eraser width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Select an image or drag & drop</h3>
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
                  <div
                    className={`bg-preview-fill ${
                      bgColor === "transparent"
                        ? "checkerboard-bg"
                        : bgColor === "#ffffff"
                        ? "bg-swatch-white"
                        : bgColor === "#19191e"
                        ? "bg-swatch-dark"
                        : "bg-swatch-brand"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={resultUrl} alt="Cutout" />
                  </div>
                }
                labels={["Original", "Cutout"]}
                defaultPosition={50}
                aspectRatio={dimensions ? `${dimensions.w} / ${dimensions.h}` : "4 / 3"}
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
                    <h4 className="ai-processing-header">{statusMessage || "Removing background..."}</h4>
                    <span className="ai-processing-subtext">{progress}% complete</span>
                    <div className="progress-bar-container">
                      <Progress value={progress} max={100} />
                    </div>
                  </div>
                )}
                {!isProcessing && errorMessage && (
                  <div className="ai-error-overlay">
                    <AlertCircle width={36} height={36} className="text-danger" />
                    <h4 className="ai-error-title">AI Processing Failed</h4>
                    <p className="ai-error-desc">{errorMessage}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => file && runBackgroundRemoval(file, bgColor)}
                    >
                      <RefreshCw width={14} height={14} className="notice-icon" />
                      Retry Background Removal
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar: Controls & Actions */}
          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Background Color</h3>
              <div className="ai-color-palette">
                <button
                  type="button"
                  title="Transparent Background"
                  className={`ai-color-chip ai-color-chip-checkerboard ${bgColor === "transparent" ? "ai-color-chip-active" : ""}`}
                  onClick={() => {
                    setBgColor("transparent");
                    if (file) runBackgroundRemoval(file, "transparent");
                  }}
                />
                <button
                  type="button"
                  title="Pure White"
                  className={`ai-color-chip ai-color-chip-white ${bgColor === "#ffffff" ? "ai-color-chip-active" : ""}`}
                  onClick={() => {
                    setBgColor("#ffffff");
                    if (file) runBackgroundRemoval(file, "#ffffff");
                  }}
                />
                <button
                  type="button"
                  title="Dark Charcoal"
                  className={`ai-color-chip ai-color-chip-dark ${bgColor === "#19191e" ? "ai-color-chip-active" : ""}`}
                  onClick={() => {
                    setBgColor("#19191e");
                    if (file) runBackgroundRemoval(file, "#19191e");
                  }}
                />
                <button
                  type="button"
                  title="Brand Color"
                  className={`ai-color-chip ai-color-chip-brand ${bgColor === "#121212" ? "ai-color-chip-active" : ""}`}
                  onClick={() => {
                    setBgColor("#121212");
                    if (file) runBackgroundRemoval(file, "#121212");
                  }}
                />
              </div>
            </div>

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
                    Download Transparent PNG
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="button"
                    disabled={isProcessing}
                    loading={isProcessing}
                    onClick={() => file && runBackgroundRemoval(file, bgColor)}
                  >
                    {isProcessing ? "Processing..." : "Remove Background"}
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
                    ? [{ blob: resultBlob, name: `nobg-${file?.name || "cutout"}.png` }]
                    : file
                    ? [file]
                    : []
                }
                sourceTool="removebg"
                sourceToolLabel="Background Remover"
                primaryActionKey="compress"
                secondaryActionKeys={["resize", "crop", "webp", "enhance"]}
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
