"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Globe, Download, Trash2, Package, AlertCircle } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Badge } from "@/components/arc/badge/badge";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { consumeWorkflowImages, formatFileSize } from "@/lib/imageWorkflowBridge";
import { WorkflowBanner } from "@/components/image-tools/WorkflowBanner";

interface GeneratedAsset {
  filename: string;
  sizeLabel: string;
  blob: Blob;
  previewUrl: string;
}

const PNG_SPECS = [
  { size: 16, filename: "favicon-16x16.png", label: "16×16 (Browser Tab)" },
  { size: 32, filename: "favicon-32x32.png", label: "32×32 (Taskbar / HiDPI)" },
  { size: 48, filename: "favicon-48x48.png", label: "48×48 (ICO Layer)" },
  { size: 180, filename: "apple-touch-icon.png", label: "180×180 (Apple Touch)" },
  { size: 192, filename: "android-chrome-192x192.png", label: "192×192 (Android PWA)" },
  { size: 512, filename: "android-chrome-512x512.png", label: "512×512 (PWA Splash)" },
];

function buildIcoBlob(entries: Array<{ size: number; bytes: Uint8Array }>): Blob {
  const headerSize = 6;
  const dirEntrySize = 16;
  const dataOffsetStart = headerSize + entries.length * dirEntrySize;
  const totalDataBytes = entries.reduce((sum, e) => sum + e.bytes.byteLength, 0);

  const buffer = new ArrayBuffer(dataOffsetStart + totalDataBytes);
  const view = new DataView(buffer);
  const out = new Uint8Array(buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = 1 (ICO)
  view.setUint16(4, entries.length, true); // image count

  let currentOffset = dataOffsetStart;
  entries.forEach((entry, i) => {
    const dirBase = headerSize + i * dirEntrySize;
    const dim = entry.size >= 256 ? 0 : entry.size;
    view.setUint8(dirBase + 0, dim); // width
    view.setUint8(dirBase + 1, dim); // height
    view.setUint8(dirBase + 2, 0); // palette colors
    view.setUint8(dirBase + 3, 0); // reserved
    view.setUint16(dirBase + 4, 1, true); // color planes
    view.setUint16(dirBase + 6, 32, true); // bits per pixel
    view.setUint32(dirBase + 8, entry.bytes.byteLength, true); // payload size
    view.setUint32(dirBase + 12, currentOffset, true); // payload offset

    out.set(entry.bytes, currentOffset);
    currentOffset += entry.bytes.byteLength;
  });

  return new Blob([buffer], { type: "image/x-icon" });
}

function drawSquareIcon(
  img: HTMLImageElement,
  size: number,
  fitMode: "contain" | "cover",
  shape: "square" | "rounded" | "circle"
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas context unavailable"));
      return;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (shape !== "square") {
      ctx.beginPath();
      if (shape === "circle") {
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      } else {
        const r = Math.round(size * 0.18);
        ctx.roundRect(0, 0, size, size, r);
      }
      ctx.clip();
    }

    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const scale =
      fitMode === "cover"
        ? Math.max(size / iw, size / ih)
        : Math.min(size / iw, size / ih);

    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = (size - drawW) / 2;
    const dy = (size - drawH) / 2;

    ctx.drawImage(img, dx, dy, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to render icon PNG"));
      },
      "image/png"
    );
  });
}

export default function FaviconGeneratorClient() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [fitMode, setFitMode] = useState<"contain" | "cover">("contain");
  const [shape, setShape] = useState<"square" | "rounded" | "circle">("square");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [workflowImport, setWorkflowImport] = useState<{
    sourceToolLabel: string;
    count: number;
  } | null>(null);

  const [icoBlob, setIcoBlob] = useState<Blob | null>(null);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const assetsRef = useRef<GeneratedAsset[]>([]);

  useEffect(() => {
    assetsRef.current = assets;
  }, [assets]);

  const cleanupAssets = useCallback((list: GeneratedAsset[]) => {
    list.forEach((a) => URL.revokeObjectURL(a.previewUrl));
  }, []);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      cleanupAssets(assetsRef.current);
    };
  }, [sourceUrl, cleanupAssets]);

  const generateAll = useCallback(
    async (
      imgUrl: string,
      selectedFit: "contain" | "cover",
      selectedShape: "square" | "rounded" | "circle"
    ) => {
      setIsGenerating(true);
      try {
        const img = new window.Image();
        img.src = imgUrl;
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });

        const generated: GeneratedAsset[] = [];
        const icoLayers: Array<{ size: number; bytes: Uint8Array }> = [];

        for (const spec of PNG_SPECS) {
          const pngBlob = await drawSquareIcon(img, spec.size, selectedFit, selectedShape);
          if (spec.size === 16 || spec.size === 32 || spec.size === 48) {
            const arr = new Uint8Array(await pngBlob.arrayBuffer());
            icoLayers.push({ size: spec.size, bytes: arr });
          }
          if (spec.size !== 48) {
            generated.push({
              filename: spec.filename,
              sizeLabel: spec.label,
              blob: pngBlob,
              previewUrl: URL.createObjectURL(pngBlob),
            });
          }
        }

        const builtIco = buildIcoBlob(icoLayers);
        setIcoBlob(builtIco);
        setAssets((prev) => {
          cleanupAssets(prev);
          return generated;
        });
      } catch (err) {
        console.error("Favicon generation error:", err);
        setErrorMessage("Could not decode this image file. Please try a PNG, SVG, JPG, or WebP file.");
      } finally {
        setIsGenerating(false);
      }
    },
    [cleanupAssets]
  );

  const handleFileSelect = useCallback(
    (selectedFile: File) => {
      if (!selectedFile.type.startsWith("image/") && !selectedFile.name.toLowerCase().endsWith(".svg")) {
        setErrorMessage("Please select a valid image file (PNG, SVG, JPG, or WebP).");
        return;
      }
      setErrorMessage(null);
      const objUrl = URL.createObjectURL(selectedFile);
      setSourceUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objUrl;
      });
      setFile(selectedFile);
      void generateAll(objUrl, fitMode, shape);
    },
    [fitMode, shape, generateAll]
  );

  useEffect(() => {
    consumeWorkflowImages("favicon").then((res) => {
      if (res && res.files.length > 0) {
        setWorkflowImport({
          sourceToolLabel: res.sourceToolLabel,
          count: res.files.length,
        });
        handleFileSelect(res.files[0]);
      }
    });
  }, [handleFileSelect]);

  const handleOptionChange = (
    nextFit: "contain" | "cover",
    nextShape: "square" | "rounded" | "circle"
  ) => {
    setFitMode(nextFit);
    setShape(nextShape);
    if (sourceUrl) {
      void generateAll(sourceUrl, nextFit, nextShape);
    }
  };

  const downloadIcoOnly = () => {
    if (!icoBlob) return;
    saveAs(icoBlob, "favicon.ico");
  };

  const downloadBundleZip = async () => {
    if (!icoBlob || assets.length === 0) return;
    const zip = new JSZip();
    zip.file("favicon.ico", icoBlob);
    for (const asset of assets) {
      zip.file(asset.filename, asset.blob);
    }
    zip.file(
      "site.webmanifest",
      JSON.stringify(
        {
          name: "My App",
          short_name: "App",
          icons: [
            { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
          ],
          theme_color: "#ffffff",
          background_color: "#ffffff",
          display: "standalone",
        },
        null,
        2
      )
    );
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "snapimg-favicon-pack.zip");
  };

  const resetAll = () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    cleanupAssets(assets);
    setFile(null);
    setSourceUrl(null);
    setIcoBlob(null);
    setAssets([]);
    setErrorMessage(null);
  };

  const preview32 = assets.find((a) => a.filename === "favicon-32x32.png")?.previewUrl;

  return (
    <div className="tool-workspace">
      {workflowImport && (
        <WorkflowBanner
          sourceToolLabel={workflowImport.sourceToolLabel}
          itemCount={workflowImport.count}
          currentToolActionLabel="Loaded for Favicon generation"
          onDismiss={() => setWorkflowImport(null)}
        />
      )}

      {errorMessage && (
        <div className="notice-box notice-danger" role="alert">
          <AlertCircle size={18} className="notice-icon" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!sourceUrl ? (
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
            if (e.dataTransfer.files?.[0]) {
              handleFileSelect(e.dataTransfer.files[0]);
            }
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
            <Globe width={32} height={32} strokeWidth={1.75} />
          </div>
          <h3 className="dropzone-heading">Drop a logo or image to generate favicons</h3>
          <p className="dropzone-hint">
            Generates multi-size favicon.ico (16/32/48px), Apple Touch Icon, and PWA icons locally
          </p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleFileSelect(e.target.files[0]);
                e.target.value = "";
              }
            }}
            accept="image/*"
            hidden
          />
        </div>
      ) : (
        <div className="tool-layout-grid">
          <div className="tool-main-panel">
            <div className="preview-panel">
              <div className="preview-panel-header">
                <div className="flex-align-gap-sm flex-wrap-gap">
                  <Badge tone="neutral" size="sm" pill>
                    {file?.name}
                  </Badge>
                  {icoBlob && (
                    <Badge tone="success" size="sm" pill>
                      favicon.ico ({formatFileSize(icoBlob.size)})
                    </Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={resetAll}>
                  <Trash2 size={14} className="notice-icon" /> Reset
                </Button>
              </div>

              {/* Live Browser Tab Preview */}
              {preview32 && (
                <div className="favicon-tab-preview-bar">
                  <span className="favicon-tab-label">
                    Browser Tab Preview:
                  </span>
                  <div className="favicon-tab-pill">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview32} alt="Tab icon preview" width={16} height={16} />
                    <span>Your Website</span>
                  </div>
                </div>
              )}

              <div className="preview-grid">
                {assets.map((asset) => (
                  <div key={asset.filename} className="favicon-asset-card">
                    <div className="favicon-asset-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.previewUrl}
                        alt={asset.filename}
                        className="favicon-asset-img"
                      />
                    </div>
                    <div>
                      <div className="favicon-asset-name">{asset.filename}</div>
                      <div className="favicon-asset-meta">
                        {asset.sizeLabel} • {formatFileSize(asset.blob.size)}
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={() => saveAs(asset.blob, asset.filename)}
                    >
                      <Download size={13} className="notice-icon" /> Save PNG
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="tool-sidebar-panel">
            <div className="sidebar-card">
              <h3 className="sidebar-card-title">Icon Settings</h3>

              <div className="flex-col-gap">
                <span className="form-label">Image Fit</span>
                <SegmentedControl
                  value={fitMode}
                  onValueChange={(val) =>
                    handleOptionChange(val as "contain" | "cover", shape)
                  }
                  fullWidth
                  options={[
                    { value: "contain", label: "Fit (Contain)" },
                    { value: "cover", label: "Fill (Cover)" },
                  ]}
                />
              </div>

              <div className="flex-col-gap">
                <span className="form-label">Corner Shape</span>
                <SegmentedControl
                  value={shape}
                  onValueChange={(val) =>
                    handleOptionChange(fitMode, val as "square" | "rounded" | "circle")
                  }
                  fullWidth
                  options={[
                    { value: "square", label: "Square" },
                    { value: "rounded", label: "Rounded" },
                    { value: "circle", label: "Circle" },
                  ]}
                />
              </div>

              <div className="sidebar-actions-group">
                <Button
                  variant="primary"
                  size="lg"
                  type="button"
                  onClick={downloadBundleZip}
                  loading={isGenerating}
                  disabled={isGenerating || !icoBlob}
                >
                  <Package size={16} className="notice-icon" /> Download Full Pack (.ZIP)
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  type="button"
                  onClick={downloadIcoOnly}
                  disabled={isGenerating || !icoBlob}
                >
                  <Download size={16} className="notice-icon" /> Download favicon.ico Only
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
