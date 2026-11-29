"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Eraser,
  FileArchive,
  Image as ImageIcon,
  Camera,
  Zap,
  FileText,
  FileEdit,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/arc/button/button";
import EnhanceClient from "@/app/enhance/EnhanceClient";
import RemoveBgClient from "@/app/removebg/RemoveBgClient";
import CompressImagesClient from "@/app/compressimages/CompressImagesClient";
import ConvertPngClient from "@/app/convertpng/ConvertPngClient";
import ConvertJpgClient from "@/app/convertjpg/ConvertJpgClient";
import ConvertWebpClient from "@/app/convertwebp/ConvertWebpClient";
import ConvertPdfClient from "@/app/convertpdf/ConvertPdfClient";

export type StudioTabKey = "enhance" | "removebg" | "compress" | "png" | "jpg" | "webp" | "pdf" | "pdfeditor";

interface StudioToolTab {
  key: StudioTabKey;
  label: string;
  tagline: string;
  desc: string;
  icon: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
  badge: {
    text: string;
    tone: "neutral" | "success" | "info" | "warning";
  };
}

const STUDIO_TABS: StudioToolTab[] = [
  {
    key: "enhance",
    label: "AI Photo Enhancer",
    tagline: "Ultra-Clear 4K & Face Restoration",
    desc: "Restore facial details, skin micro-texture, and upscale photos up to 4K.",
    icon: Sparkles,
    badge: { text: "AI Studio", tone: "info" },
  },
  {
    key: "removebg",
    label: "Remove Background",
    tagline: "Precision Alpha Matting",
    desc: "Hair-level precision background removal with transparent PNG export.",
    icon: Eraser,
    badge: { text: "AI Powered", tone: "success" },
  },
  {
    key: "compress",
    label: "Compress Images",
    tagline: "Ultra-Fast File Optimization",
    desc: "Shrink JPG, PNG, and WebP file sizes up to 80% with lossless or lossy controls.",
    icon: FileArchive,
    badge: { text: "Popular", tone: "info" },
  },
  {
    key: "png",
    label: "Convert to PNG",
    tagline: "Lossless Full-Color PNG",
    desc: "Convert JPG, WebP, GIF to clean lossless PNG with alpha channel.",
    icon: ImageIcon,
    badge: { text: "Lossless", tone: "success" },
  },
  {
    key: "jpg",
    label: "Convert to JPG",
    tagline: "Clean, High-Quality JPG",
    desc: "Convert PNG, WebP, SVG, and GIFs to standard compressed JPG.",
    icon: Camera,
    badge: { text: "Fast", tone: "info" },
  },
  {
    key: "webp",
    label: "Convert to WebP",
    tagline: "Next-Gen Web Compression",
    desc: "Modern Google WebP compression for lightning-fast websites.",
    icon: Zap,
    badge: { text: "Modern", tone: "neutral" },
  },
  {
    key: "pdf",
    label: "Img to PDF",
    tagline: "Multi-Image Document Assembly",
    desc: "Combine multiple photos into a crisp A4 PDF or separate page files.",
    icon: FileText,
    badge: { text: "Multi-page", tone: "neutral" },
  },
  {
    key: "pdfeditor",
    label: "PDF Editor",
    tagline: "Edit Text, Detect Fonts & Sign",
    desc: "Full-featured PDF editor: click any text to edit with auto-detected fonts, annotate, redact, and sign.",
    icon: FileEdit,
    badge: { text: "Pro Editor", tone: "info" },
  },
];

export default function StudioWorkspace() {
  const [activeTab, setActiveTab] = useState<StudioTabKey>("enhance");

  // Read URL hash on mount and synchronize
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "") as StudioTabKey;
      if (STUDIO_TABS.some((t) => t.key === hash)) {
        setActiveTab(hash);
      }
    };

    const handleStudioHandoff = (e: Event) => {
      const customEvent = e as CustomEvent<{ targetTab: StudioTabKey }>;
      if (customEvent.detail && customEvent.detail.targetTab) {
        handleTabSelect(customEvent.detail.targetTab);
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("snapimg:studio-handoff", handleStudioHandoff);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("snapimg:studio-handoff", handleStudioHandoff);
    };
  }, []);

  const handleTabSelect = (tabKey: StudioTabKey) => {
    setActiveTab(tabKey);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${tabKey}`);
    }
  };

  const activeTool = STUDIO_TABS.find((t) => t.key === activeTab) || STUDIO_TABS[0];

  return (
    <div className="studio-workspace-container" id="studio">
      {/* Left Sidebar / Tab Navigation Rail */}
      <aside className="studio-sidebar" aria-label="Studio Tools Navigation">

        <nav className="studio-tab-list" role="tablist">
          {STUDIO_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`studio-tab-item ${isSelected ? "studio-tab-item-active" : ""}`}
                onClick={() => handleTabSelect(tab.key)}
              >
                <div className="studio-tab-icon-wrap">
                  <Icon size={20} strokeWidth={isSelected ? 2.25 : 1.75} />
                </div>
                <div className="studio-tab-info">
                  <span className="studio-tab-label">{tab.label}</span>
                  <span className="studio-tab-tagline">{tab.tagline}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Stage: Active Tool Workspace */}
      <main className="studio-main-stage" role="tabpanel" aria-label={activeTool.label}>
        <div className="studio-stage-content">
          {activeTab === "enhance" && <EnhanceClient embedded />}
          {activeTab === "removebg" && <RemoveBgClient embedded />}
          {activeTab === "compress" && <CompressImagesClient embedded />}
          {activeTab === "png" && <ConvertPngClient embedded />}
          {activeTab === "jpg" && <ConvertJpgClient embedded />}
          {activeTab === "webp" && <ConvertWebpClient embedded />}
          {activeTab === "pdf" && <ConvertPdfClient embedded />}
          {activeTab === "pdfeditor" && (
            <div className="pdf-editor-preview-card">
              <div className="dropzone-container" onClick={() => (window.location.href = "/pdf-editor")}>
                <div className="dropzone-icon-box">
                  <FileEdit width={32} height={32} strokeWidth={1.75} />
                </div>
                <h3 className="dropzone-heading">Open Full-Screen PDF Editor</h3>
                <p className="dropzone-hint">
                  Edit existing text with automatic font detection, sign documents, redact, and draw shapes
                </p>
                <Link href="/pdf-editor">
                  <Button variant="primary" size="lg" className="btn-mt-lg">
                    Launch PDF Editor Workspace →
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
