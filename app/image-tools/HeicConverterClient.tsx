"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Trash2, UploadCloud, CheckCircle2, Image as ImageIcon, AlertCircle } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Progress } from "@/components/arc/progress/progress";
import { Tooltip } from "@/components/arc/tooltip/tooltip";
import { Slider } from "@/components/arc/slider/slider";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { NextActionsPanel } from "@/components/image-tools/NextActionsPanel";
import { PreviewCardAction } from "@/components/image-tools/PreviewCardAction";
import { formatFileSize } from "@/lib/imageWorkflowBridge";

export type HeicOutputFormat = "jpg" | "png" | "webp";

interface UploadedHeicFile {
  id: string;
  file: File;
}

interface ProcessedHeicFile {
  id: string;
  blob: Blob;
  previewUrl: string;
  name: string;
  originalSize: number;
  processedSize: number;
  error?: string;
}

interface HeicConverterClientProps {
  defaultFormat?: HeicOutputFormat;
}

const HEIC_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

function isHeicFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return (
    HEIC_MIME_TYPES.has(file.type.toLowerCase()) ||
    lower.endsWith(".heic") ||
    lower.endsWith(".heif")
  );
}

function getOutputName(originalName: string, format: HeicOutputFormat): string {
  const base = originalName.replace(/\.[^/.]+$/, "");
  return `${base}.${format}`;
}

async function blobToWebp(pngBlob: Blob, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(pngBlob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob) resolve(webpBlob);
          else reject(new Error("Failed to encode WebP"));
        },
        "image/webp",
        quality
      );
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export default function HeicConverterClient({
  defaultFormat = "jpg",
}: HeicConverterClientProps) {
  const [files, setFiles] = useState<UploadedHeicFile[]>([]);
  const [processedMap, setProcessedMap] = useState<Record<string, ProcessedHeicFile>>({});
  const [format, setFormat] = useState<HeicOutputFormat>(defaultFormat);
  const [quality, setQuality] = useState<number>(92);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hasDownloaded, setHasDownloaded] = useState<boolean>(false);
  const [invalidNotice, setInvalidNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const processedMapRef = useRef<Record<string, ProcessedHeicFile>>({});

  useEffect(() => {
    processedMapRef.current = processedMap;
  }, [processedMap]);

  const revokeAllPreviews = useCallback((map: Record<string, ProcessedHeicFile>) => {
    Object.values(map).forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  }, []);

  useEffect(() => {
    return () => {
      revokeAllPreviews(processedMapRef.current);
    };
  }, [revokeAllPreviews]);

  const convertSingleHeic = useCallback(
    async (item: UploadedHeicFile, targetFormat: HeicOutputFormat, targetQuality: number): Promise<ProcessedHeicFile> => {
      const heic2any = (await import("heic2any")).default;
      const toType = targetFormat === "jpg" ? "image/jpeg" : "image/png";
      const result = await heic2any({
        blob: item.file,
        toType,
        quality: targetFormat === "jpg" ? targetQuality / 100 : undefined,
      });

      const firstBlob = Array.isArray(result) ? result[0] : result;
      const finalBlob =
        targetFormat === "webp"
          ? await blobToWebp(firstBlob, targetQuality / 100)
          : firstBlob;

      return {
        id: item.id,
        blob: finalBlob,
        previewUrl: URL.createObjectURL(finalBlob),
        name: item.file.name,
        originalSize: item.file.size,
        processedSize: finalBlob.size,
      };
    },
    []
  );

  const runConversion = useCallback(
    async (
      itemsToConvert: UploadedHeicFile[],
      targetFormat: HeicOutputFormat,
      targetQuality: number,
      replaceExisting: boolean
    ) => {
      if (itemsToConvert.length === 0) return;
      setIsProcessing(true);
      setProgress(0);
      setHasDownloaded(false);

      if (replaceExisting) {
        revokeAllPreviews(processedMapRef.current);
        setProcessedMap({});
      }

      const total = itemsToConvert.length;
      for (let i = 0; i < total; i++) {
        const item = itemsToConvert[i];
        try {
          const converted = await convertSingleHeic(item, targetFormat, targetQuality);
          setProcessedMap((prev) => {
            const old = prev[item.id];
            if (old?.previewUrl) URL.revokeObjectURL(old.previewUrl);
            return { ...prev, [item.id]: converted };
          });
        } catch (err) {
          console.error("HEIC conversion error:", item.file.name, err);
          setProcessedMap((prev) => ({
            ...prev,
            [item.id]: {
              id: item.id,
              blob: new Blob(),
              previewUrl: "",
              name: item.file.name,
              originalSize: item.file.size,
              processedSize: 0,
              error: "Could not decode HEIC/HEIF file. Please verify the file is valid.",
            },
          }));
        }
        setProgress(Math.round(((i + 1) / total) * 100));
      }

      setIsProcessing(false);
    },
    [convertSingleHeic, revokeAllPreviews]
  );

  const addFiles = useCallback(
    (newFiles: File[]) => {
      const valid = newFiles.filter(isHeicFile);
      const skipped = newFiles.length - valid.length;

      if (skipped > 0) {
        setInvalidNotice(
          valid.length === 0
            ? "Please select .heic or .heif image files."
            : `${skipped} non-HEIC file(s) skipped. Only .heic and .heif files are supported here.`
        );
      } else {
        setInvalidNotice(null);
      }

      if (valid.length === 0) return;

      const uploadedList: UploadedHeicFile[] = valid.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
        file,
      }));

      setFiles((prev) => [...prev, ...uploadedList]);
      void runConversion(uploadedList, format, quality, false);
    },
    [format, quality, runConversion]
  );

  const handleFormatChange = (newFormat: string) => {
    const nextFmt = newFormat as HeicOutputFormat;
    setFormat(nextFmt);
    if (files.length > 0 && !isProcessing) {
      void runConversion(files, nextFmt, quality, true);
    }
  };

  const handleReconvert = () => {
    if (files.length > 0 && !isProcessing) {
      void runConversion(files, format, quality, true);
    }
  };

  const deleteFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    setProcessedMap((prev) => {
      const next = { ...prev };
      if (next[id]?.previewUrl) URL.revokeObjectURL(next[id].previewUrl);
      delete next[id];
      return next;
    });
    setHasDownloaded(false);
  };

  const resetState = () => {
    revokeAllPreviews(processedMapRef.current);
    setFiles([]);
    setProcessedMap({});
    setProgress(0);
    setHasDownloaded(false);
    setInvalidNotice(null);
  };

  const readyFiles = files
    .map((f) => processedMap[f.id])
    .filter((item): item is ProcessedHeicFile => Boolean(item && !item.error && item.blob.size > 0));

  const downloadAll = async () => {
    if (readyFiles.length === 0) return;
    if (readyFiles.length === 1) {
      saveAs(readyFiles[0].blob, getOutputName(readyFiles[0].name, format));
    } else {
      const zip = new JSZip();
      for (const item of readyFiles) {
        zip.file(getOutputName(item.name, format), item.blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `snapimg-heic-to-${format}.zip`);
    }
    setHasDownloaded(true);
  };

  const handleDownloadSingle = (item: ProcessedHeicFile) => {
    saveAs(item.blob, getOutputName(item.name, format));
    setHasDownloaded(true);
  };

  const totalOriginalBytes = readyFiles.reduce((acc, item) => acc + item.originalSize, 0);
  const totalProcessedBytes = readyFiles.reduce((acc, item) => acc + item.processedSize, 0);

  const handoffFiles = readyFiles.map((item) => ({
    blob: item.blob,
    name: getOutputName(item.name, format),
  }));

  const formatLabel = format.toUpperCase();
  const sourceToolId = `heic-to-${format}`;
  const sourceToolLabel = `HEIC to ${formatLabel}`;

  return (
    <div className="tool-workspace">
      {invalidNotice && (
        <div className="notice-box notice-warning" role="status">
          <AlertCircle size={16} className="notice-icon" />
          <span>{invalidNotice}</span>
        </div>
      )}

      {files.length === 0 ? (
        <div
          className={`dropzone-container ${isDragging ? "is-dragover" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer?.files) {
              addFiles(Array.from(e.dataTransfer.files));
            }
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
            multiple
            onChange={(e) => {
              if (e.target.files) {
                addFiles(Array.from(e.target.files));
                e.target.value = "";
              }
            }}
            accept=".heic,.heif,image/heic,image/heif"
            hidden
          />
          <div className="dropzone-icon-box">
            <UploadCloud width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">
            Drop iPhone HEIC / HEIF photos to convert to {formatLabel}
          </h3>
          <p className="dropzone-hint">
            Supports .HEIC and .HEIF batch conversion — 100% private in your browser
          </p>
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <h3>
                  {isProcessing
                    ? `Converting HEIC to ${formatLabel}…`
                    : `HEIC Photos (${files.length})`}
                </h3>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                >
                  Add More
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  onChange={(e) => {
                    if (e.target.files) {
                      addFiles(Array.from(e.target.files));
                      e.target.value = "";
                    }
                  }}
                  accept=".heic,.heif,image/heic,image/heif"
                  hidden
                />
              </div>

              <div className="preview-grid">
                {files.map((item) => {
                  const processed = processedMap[item.id];
                  return (
                    <div key={item.id} className="preview-card">
                      {processed && !processed.error ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={processed.previewUrl}
                          alt={item.file.name}
                          className="preview-thumb"
                        />
                      ) : (
                        <div className="preview-thumb flex-center-col preview-placeholder-box">
                          {processed?.error ? (
                            <>
                              <AlertCircle size={22} className="text-danger" />
                              <span className="preview-placeholder-text">{processed.error}</span>
                            </>
                          ) : (
                            <>
                              <ImageIcon size={22} />
                              <span className="preview-placeholder-text">
                                Decoding {item.file.name}…
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      <Tooltip content="Remove file">
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          className="preview-delete-btn"
                          onClick={() => deleteFile(item.id)}
                          aria-label={`Remove ${item.file.name}`}
                        >
                          <Trash2 width={14} height={14} />
                        </Button>
                      </Tooltip>

                      {processed && !processed.error && (
                        <PreviewCardAction
                          file={{
                            blob: processed.blob,
                            name: getOutputName(processed.name, format),
                          }}
                          sourceTool={sourceToolId}
                          sourceToolLabel={sourceToolLabel}
                          onDownload={() => handleDownloadSingle(processed)}
                          primaryAction={{
                            key: "compress",
                            label: "Compress",
                            icon: "compress",
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            {isProcessing && (
              <div className="sidebar-card">
                <h3 className="sidebar-card-title">Decoding HEIC</h3>
                <Progress value={progress} label="Conversion progress" showValue />
              </div>
            )}

            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Export Settings</h3>

              <div className="flex-col-gap">
                <span className="form-label">Output Format</span>
                <SegmentedControl
                  value={format}
                  onValueChange={handleFormatChange}
                  fullWidth
                  options={[
                    { value: "jpg", label: "JPG" },
                    { value: "png", label: "PNG" },
                    { value: "webp", label: "WebP" },
                  ]}
                />

                {format !== "png" && (
                  <div className="slider-wrapper">
                    <Slider
                      label="Output Quality"
                      value={quality}
                      min={60}
                      max={100}
                      step={1}
                      showValue
                      format={(v) => `${v}%`}
                      onValueChange={(val) => setQuality(Array.isArray(val) ? val[0] : val)}
                      onValueCommit={() => {
                        if (files.length > 0 && !isProcessing) {
                          handleReconvert();
                        }
                      }}
                    />
                  </div>
                )}

                {readyFiles.length > 0 && (
                  <p className="text-secondary text-sm">
                    {readyFiles.length} converted • {formatFileSize(totalOriginalBytes)} →{" "}
                    {formatFileSize(totalProcessedBytes)}
                  </p>
                )}
              </div>

              <div className="sidebar-actions-group">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={downloadAll}
                  disabled={isProcessing || readyFiles.length === 0}
                  type="button"
                  className="w-full"
                >
                  {hasDownloaded ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Download Again ({readyFiles.length})</span>
                    </>
                  ) : (
                    `Download All ${formatLabel} (${readyFiles.length})`
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={resetState}
                  disabled={isProcessing}
                  type="button"
                >
                  Reset / Clear
                </Button>
              </div>
            </div>

            {!isProcessing && handoffFiles.length > 0 && (
              <NextActionsPanel
                files={handoffFiles}
                sourceTool={sourceToolId}
                sourceToolLabel={sourceToolLabel}
                primaryActionKey="compress"
                secondaryActionKeys={["resize", "removebg", "webp", "pdf", "enhance"]}
                originalBytes={totalOriginalBytes}
                processedBytes={totalProcessedBytes}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
