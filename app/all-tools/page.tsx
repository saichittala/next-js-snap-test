import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import {
  Sparkles,
  Eraser,
  ImageIcon,
  Camera,
  Zap,
  FileText,
  FileEdit,
  ArrowRight,
  Code2,
  Minimize2,
  Crop,
  Layers,
  FilePlus2,
  FileMinus2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "All Free Online Tools Directory | SnapImg",
  description:
    "Explore the complete suite of SnapImg free tools: AI Photo Enhancer, Background Remover, Image Converters (JPG, PNG, WebP), PDF Editor, and Developer Utilities.",
  alternates: {
    canonical: "https://snapimg.site/all-tools",
  },
  openGraph: {
    title: "All Free Online Tools Directory | SnapImg",
    description: "Explore the complete suite of SnapImg free image, PDF, and developer tools.",
    url: "https://snapimg.site/all-tools",
    siteName: "SnapIMG",
    type: "website",
  },
};

interface ToolCard {
  title: string;
  desc: string;
  href: string;
  badge?: string;
  icon: React.ReactNode;
}

const AI_TOOLS: ToolCard[] = [
  {
    title: "AI Photo Enhancer",
    desc: "Remini-grade facial restoration, texture sharpening, and 2×/4× neural super-resolution.",
    href: "/enhance",
    badge: "AI Powered",
    icon: <Sparkles size={20} className="tool-icon-svg" />,
  },
  {
    title: "Background Remover",
    desc: "BiRefNet bilateral reference network with hair-level alpha matting and instant transparent PNG export.",
    href: "/removebg",
    badge: "AI Powered",
    icon: <Eraser size={20} className="tool-icon-svg" />,
  },
];

const IMAGE_TOOLS: ToolCard[] = [
  {
    title: "Compress Images",
    desc: "Ultra-fast customizable JPEG, PNG, and WebP compression with zero quality compromise.",
    href: "/compressimages",
    badge: "High Efficiency",
    icon: <Minimize2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to PNG",
    desc: "Lossless conversion of JPG, WebP, GIF, and SVG images with full alpha transparency support.",
    href: "/convertpng",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to JPG",
    desc: "Convert PNG, WebP, SVG, and camera formats to high-compatibility compressed JPEG format.",
    href: "/convertjpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to WebP",
    desc: "Next-gen WebP conversion delivering 30%+ file size reduction for ultra-fast web loading speeds.",
    href: "/convertwebp",
    badge: "Web Performance",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to PNG",
    desc: "Direct high-intent conversion from standard JPEG to lossless 24-bit PNG with transparency preservation.",
    href: "/image-tools/jpg-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "PNG to JPG",
    desc: "Cleanly convert transparent or high-res PNG graphics into optimized, small JPEG images.",
    href: "/image-tools/png-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to WebP",
    desc: "Compress standard JPEG photos into Google's lightweight next-gen WebP format.",
    href: "/image-tools/jpg-to-webp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "SVG to PNG Rasterizer",
    desc: "Render scalable SVG vectors into crisp high-resolution PNG images at any custom dimension.",
    href: "/image-tools/svg-to-png",
    icon: <Layers size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image Resizer",
    desc: "Quickly scale image width and height with aspect ratio lock and high-quality interpolation.",
    href: "/image-tools/image-resizer",
    icon: <Crop size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image to Base64",
    desc: "Encode any image file into an inline Data URI string for HTML and CSS embedding.",
    href: "/image-tools/image-to-base64",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
];

const PDF_TOOLS: ToolCard[] = [
  {
    title: "Full-Featured PDF Editor",
    desc: "Edit existing text with automatic font detection, sign documents, redact sensitive info, and draw.",
    href: "/pdf-editor",
    badge: "Vector Typography",
    icon: <FileEdit size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert Images to PDF",
    desc: "Assemble multiple JPG, PNG, and WebP images into a single cohesive, high-resolution A4 PDF document.",
    href: "/convertpdf",
    icon: <FileText size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to JPG",
    desc: "Extract PDF pages into individual crisp 300 DPI JPEG image files.",
    href: "/pdf-tools/pdf-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to PNG",
    desc: "Render PDF documents into lossless PNG graphic assets with crystal-clear vector text.",
    href: "/pdf-tools/pdf-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Merge PDF Documents",
    desc: "Combine multiple PDF files into one clean, ordered multi-page document in seconds.",
    href: "/pdf-tools/merge-pdf",
    icon: <FilePlus2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Split PDF Pages",
    desc: "Extract specific page ranges or split large multi-page PDF documents into individual files.",
    href: "/pdf-tools/split-pdf",
    icon: <FileMinus2 size={20} className="tool-icon-svg" />,
  },
];

const DEV_TOOLS: ToolCard[] = [
  {
    title: "JSON Formatter & Validator",
    desc: "Prettify, minify, syntax-highlight, and validate JSON payloads with zero telemetry.",
    href: "/developer-tools/json-formatter",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Base64 Encoder & Decoder",
    desc: "Encode and decode raw strings, binary streams, and files with full UTF-8 support.",
    href: "/developer-tools/base64-encoder",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
];

export default function AllToolsPage() {
  return (
    <article className="doc-page-container" style={{ width: "var(--readable-width, 1080px)", maxWidth: "calc(100% - 32px)" }}>
      <header className="doc-header" style={{ textAlign: "center", marginBottom: 40 }}>
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill>
            Complete Platform Directory
          </Badge>
        </div>
        <h1>All SnapImg Free Online Tools</h1>
        <p className="tool-header-desc" style={{ maxWidth: 600, margin: "10px auto 0" }}>
          Workstation-grade media tools built for creators, developers, and professionals. 100% private, free, and processed inside your browser.
        </p>
      </header>

      {/* AI Studio Category */}
      <section className="doc-section" style={{ marginBottom: 44 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
            AI Studio Tools
          </h2>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>2 Tools</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18 }}>
          {AI_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} style={{ padding: 22, border: "1px solid var(--border)", borderRadius: 16, background: "var(--surface)", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div className="studio-stage-icon-box" style={{ width: 38, height: 38, borderRadius: 10 }}>
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="info" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 6px 0", color: "var(--text-primary)" }}>{tool.title}</h3>
                <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>{tool.desc}</p>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 16, color: "var(--brand)", fontSize: "0.85rem", fontWeight: 600 }}>
                Launch Tool <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Image Tools Category */}
      <section className="doc-section" style={{ marginBottom: 44 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
            Image Tools & Converters
          </h2>
          <Link href="/image-tools" style={{ fontSize: "0.88rem", color: "var(--brand)", textDecoration: "none", fontWeight: 600 }}>
            View Image Category →
          </Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
          {IMAGE_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} style={{ padding: 20, border: "1px solid var(--border)", borderRadius: 16, background: "var(--surface)", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div className="studio-stage-icon-box" style={{ width: 36, height: 36, borderRadius: 10 }}>
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="info" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "0 0 6px 0", color: "var(--text-primary)" }}>{tool.title}</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>{tool.desc}</p>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, color: "var(--brand)", fontSize: "0.82rem", fontWeight: 600 }}>
                Open Tool <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* PDF Tools Category */}
      <section className="doc-section" style={{ marginBottom: 44 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
            PDF Tools & Editors
          </h2>
          <Link href="/pdf-tools" style={{ fontSize: "0.88rem", color: "var(--brand)", textDecoration: "none", fontWeight: 600 }}>
            View PDF Category →
          </Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
          {PDF_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} style={{ padding: 20, border: "1px solid var(--border)", borderRadius: 16, background: "var(--surface)", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div className="studio-stage-icon-box" style={{ width: 36, height: 36, borderRadius: 10 }}>
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="success" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "0 0 6px 0", color: "var(--text-primary)" }}>{tool.title}</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>{tool.desc}</p>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, color: "var(--brand)", fontSize: "0.82rem", fontWeight: 600 }}>
                Open Tool <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Developer Tools Category */}
      <section className="doc-section">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
            Developer Utilities
          </h2>
          <Link href="/developer-tools" style={{ fontSize: "0.88rem", color: "var(--brand)", textDecoration: "none", fontWeight: 600 }}>
            View Developer Category →
          </Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
          {DEV_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} style={{ padding: 20, border: "1px solid var(--border)", borderRadius: 16, background: "var(--surface)", textDecoration: "none", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div className="studio-stage-icon-box" style={{ width: 36, height: 36, borderRadius: 10 }}>
                    {tool.icon}
                  </div>
                </div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: "0 0 6px 0", color: "var(--text-primary)" }}>{tool.title}</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>{tool.desc}</p>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 14, color: "var(--brand)", fontSize: "0.82rem", fontWeight: 600 }}>
                Open Tool <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
