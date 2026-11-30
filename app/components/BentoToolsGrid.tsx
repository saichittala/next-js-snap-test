"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Eraser,
  Zap,
  Image as ImageIcon,
  Camera,
  Crop,
  Layers,
  FileEdit,
  Scissors,
  FileText,
  Code2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";

export default function BentoToolsGrid() {
  return (
    <section className="bento-section-container" aria-label="Explore All SnapImg Tools">
      <div className="bento-section-header">
        <div className="bento-header-pill">
          <ShieldCheck size={14} className="text-brand" />
          <span>All-in-One Private Suite</span>
        </div>
        <h2 className="bento-section-title">Explore All Tools</h2>
        <p className="bento-section-subtitle">
          Everything runs 100% in your browser using WebAssembly and client-side neural runtimes. Zero cloud uploads, zero data storage.
        </p>
      </div>

      <div className="bento-grid">
        {/* Card 1: AI Vision & Photo Enhancement (Featured 2-column card) */}
        <div className="bento-card bento-card-featured bento-ai-card">
          <div className="bento-card-top">
            <div className="bento-icon-box bento-icon-ai">
              <Sparkles size={24} />
            </div>
            <div className="bento-card-meta">
              <div className="bento-badge-row">
                <Badge tone="info" size="sm" pill>
                  Neural AI Engine
                </Badge>
                <span className="bento-micro-stat">Zero-Delay On-Device</span>
              </div>
              <h3 className="bento-card-title">AI Vision Studio</h3>
            </div>
          </div>
          <p className="bento-card-desc">
            Studio-grade facial restoration, texture sharpening, and hair-level edge cutout powered by client-accelerated neural networks.
          </p>

          <div className="bento-tools-list">
            <Link href="/enhance" className="bento-tool-item">
              <div className="bento-tool-item-icon">
                <Sparkles size={18} className="text-brand" />
              </div>
              <div className="bento-tool-item-info">
                <div className="bento-tool-name-row">
                  <span className="bento-tool-name">AI Photo Enhancer</span>
                  <Badge tone="info" size="sm" pill>
                    4K Clarity
                  </Badge>
                </div>
                <span className="bento-tool-detail">
                  Restore facial micro-textures, fix motion blur, and upscale photos
                </span>
              </div>
              <ArrowRight size={16} className="bento-item-arrow" />
            </Link>

            <Link href="/removebg" className="bento-tool-item">
              <div className="bento-tool-item-icon">
                <Eraser size={18} className="text-success" />
              </div>
              <div className="bento-tool-item-info">
                <div className="bento-tool-name-row">
                  <span className="bento-tool-name">Background Remover</span>
                  <Badge tone="success" size="sm" pill>
                    Alpha Cutout
                  </Badge>
                </div>
                <span className="bento-tool-detail">
                  Precision hair and subject matting with transparent PNG export
                </span>
              </div>
              <ArrowRight size={16} className="bento-item-arrow" />
            </Link>
          </div>

          <div className="bento-card-footer">
            <div className="bento-feature-pills">
              <span><CheckCircle2 size={13} /> 100% Free</span>
              <span><CheckCircle2 size={13} /> No Sign-Up</span>
              <span><CheckCircle2 size={13} /> Instant Render</span>
            </div>
            <Link href="/enhance">
              <Button variant="primary" size="sm">
                Launch AI Studio <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Card 2: Image Optimization & Compression */}
        <div className="bento-card bento-img-card">
          <div className="bento-card-top">
            <div className="bento-icon-box bento-icon-img">
              <Zap size={22} />
            </div>
            <div className="bento-card-meta">
              <div className="bento-badge-row">
                <Badge tone="info" size="sm" pill>
                  WebAssembly
                </Badge>
              </div>
              <h3 className="bento-card-title">Image Optimization</h3>
            </div>
          </div>
          <p className="bento-card-desc">
            Ultra-fast lossy and lossless image compression, format transcoding, and scaling.
          </p>

          <div className="bento-tools-compact-grid">
            <Link href="/compressimages" className="bento-compact-tool">
              <Zap size={16} className="text-brand" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Compress Images</span>
                <span className="bento-compact-sub">Shrink up to 80%</span>
              </div>
            </Link>

            <Link href="/convertwebp" className="bento-compact-tool">
              <Zap size={16} className="text-info" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Convert to WebP</span>
                <span className="bento-compact-sub">Next-gen format</span>
              </div>
            </Link>

            <Link href="/convertpng" className="bento-compact-tool">
              <ImageIcon size={16} className="text-success" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Convert to PNG</span>
                <span className="bento-compact-sub">Lossless 24-bit</span>
              </div>
            </Link>

            <Link href="/convertjpg" className="bento-compact-tool">
              <Camera size={16} className="text-muted" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Convert to JPG</span>
                <span className="bento-compact-sub">Universal compatibility</span>
              </div>
            </Link>

            <Link href="/image-tools/image-resizer" className="bento-compact-tool">
              <Crop size={16} className="text-brand" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Image Resizer</span>
                <span className="bento-compact-sub">Pixel & scale presets</span>
              </div>
            </Link>

            <Link href="/image-tools/svg-to-png" className="bento-compact-tool">
              <Sparkles size={16} className="text-info" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">SVG to PNG</span>
                <span className="bento-compact-sub">Vector rasterizer (8x)</span>
              </div>
            </Link>
          </div>

          <div className="bento-card-footer">
            <Link href="/image-tools" className="w-full">
              <Button variant="secondary" size="sm" className="w-full">
                View All Image Tools <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Card 3: PDF Suite & Document Editor (Featured 2-column card) */}
        <div className="bento-card bento-card-featured bento-pdf-card">
          <div className="bento-card-top">
            <div className="bento-icon-box bento-icon-pdf">
              <FileEdit size={22} />
            </div>
            <div className="bento-card-meta">
              <div className="bento-badge-row">
                <Badge tone="warning" size="sm" pill>
                  Zero Knowledge
                </Badge>
                <span className="bento-micro-stat">100% Private Client-Side</span>
              </div>
              <h3 className="bento-card-title">PDF Workspace & Editor</h3>
            </div>
          </div>
          <p className="bento-card-desc">
            Edit text with automatic font matching, merge confidential contracts, split pages, and digitally sign without cloud leaks.
          </p>

          <div className="bento-tools-list">
            <Link href="/pdf-editor" className="bento-tool-item">
              <div className="bento-tool-item-icon">
                <FileEdit size={18} className="text-warning" />
              </div>
              <div className="bento-tool-item-info">
                <div className="bento-tool-name-row">
                  <span className="bento-tool-name">Full-Featured PDF Editor</span>
                  <Badge tone="warning" size="sm" pill>
                    Interactive
                  </Badge>
                </div>
                <span className="bento-tool-detail">
                  Click any existing text to edit, sign, draw shapes, and annotate
                </span>
              </div>
              <ArrowRight size={16} className="bento-item-arrow" />
            </Link>

            <div className="bento-subtools-row">
              <Link href="/pdf-tools/merge-pdf" className="bento-subtool-pill">
                <Layers size={14} />
                <span>Merge PDF</span>
              </Link>
              <Link href="/pdf-tools/split-pdf" className="bento-subtool-pill">
                <Scissors size={14} />
                <span>Split PDF</span>
              </Link>
              <Link href="/pdf-tools/pdf-to-jpg" className="bento-subtool-pill">
                <Camera size={14} />
                <span>PDF to JPG</span>
              </Link>
              <Link href="/convertpdf" className="bento-subtool-pill">
                <FileText size={14} />
                <span>Images to PDF</span>
              </Link>
            </div>
          </div>

          <div className="bento-card-footer">
            <div className="bento-feature-pills">
              <span><CheckCircle2 size={13} /> No Cloud Uploads</span>
              <span><CheckCircle2 size={13} /> Vector Crisp</span>
            </div>
            <Link href="/pdf-editor">
              <Button variant="primary" size="sm">
                Open PDF Editor <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Card 4: Developer & Encoding Utilities */}
        <div className="bento-card bento-dev-card">
          <div className="bento-card-top">
            <div className="bento-icon-box bento-icon-dev">
              <Code2 size={22} />
            </div>
            <div className="bento-card-meta">
              <div className="bento-badge-row">
                <Badge tone="neutral" size="sm" pill>
                  Developer RFC
                </Badge>
              </div>
              <h3 className="bento-card-title">Developer Utilities</h3>
            </div>
          </div>
          <p className="bento-card-desc">
            Standard developer utilities for encoding, formatting, and data URL generation.
          </p>

          <div className="bento-tools-compact-grid">
            <Link href="/developer-tools/json-formatter" className="bento-compact-tool">
              <Code2 size={16} className="text-brand" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">JSON Formatter</span>
                <span className="bento-compact-sub">Prettify & minify</span>
              </div>
            </Link>

            <Link href="/developer-tools/base64-encoder" className="bento-compact-tool">
              <Code2 size={16} className="text-info" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Base64 Encoder</span>
                <span className="bento-compact-sub">UTF-8 & binary</span>
              </div>
            </Link>

            <Link href="/image-tools/image-to-base64" className="bento-compact-tool">
              <ImageIcon size={16} className="text-success" />
              <div className="bento-compact-info">
                <span className="bento-compact-name">Image to Base64</span>
                <span className="bento-compact-sub">RFC 2397 Data URI</span>
              </div>
            </Link>
          </div>

          <div className="bento-card-footer">
            <Link href="/developer-tools" className="w-full">
              <Button variant="secondary" size="sm" className="w-full">
                View Dev Tools <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
