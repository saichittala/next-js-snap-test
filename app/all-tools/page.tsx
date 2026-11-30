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
    desc: "Studio-grade facial restoration, texture sharpening, and 2×/4× super-resolution upscaling.",
    href: "/enhance",
    badge: "AI Powered",
    icon: <Sparkles size={20} className="tool-icon-svg" />,
  },
  {
    title: "Background Remover",
    desc: "High-precision hair-level alpha matting with instant transparent PNG export.",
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
    title: "Image to SVG Vectorizer",
    desc: "Convert PNG, JPG, and WebP into crisp scalable SVG vectors with smooth Bézier curves and sharp corners.",
    href: "/image-tools/image-to-svg",
    badge: "Vector AI",
    icon: <Sparkles size={20} className="tool-icon-svg" />,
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
    <article className="hub-page-container">
      <header className="doc-header centered">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill>
            Complete Platform Directory
          </Badge>
        </div>
        <h1>All SnapImg Free Online Tools</h1>
        <p className="tool-header-desc centered">
          Workstation-grade media tools built for creators, developers, and professionals. 100% private, free, and processed inside your browser.
        </p>
      </header>

      {/* AI Studio Category */}
      <section className="doc-section doc-section-divided">
        <div className="hub-section-header">
          <h2 className="hub-section-title">
            AI Studio Tools
          </h2>
          <span className="hub-section-count">2 Tools</span>
        </div>
        <div className="grid-hub-cards">
          {AI_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} className="hub-tool-card">
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="info" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 className="hub-card-title">{tool.title}</h3>
                <p className="hub-card-desc">{tool.desc}</p>
              </div>
              <span className="hub-card-launch">
                Launch Tool <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Image Tools Category */}
      <section className="doc-section doc-section-divided">
        <div className="hub-section-header">
          <h2 className="hub-section-title">
            Image Tools & Converters
          </h2>
          <Link href="/image-tools" className="text-link hub-section-link">
            View Image Category →
          </Link>
        </div>
        <div className="grid-hub-cards">
          {IMAGE_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} className="hub-tool-card">
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="info" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 className="hub-card-title">{tool.title}</h3>
                <p className="hub-card-desc">{tool.desc}</p>
              </div>
              <span className="hub-card-launch">
                Open Tool <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* PDF Tools Category */}
      <section className="doc-section doc-section-divided">
        <div className="hub-section-header">
          <h2 className="hub-section-title">
            PDF Tools & Editors
          </h2>
          <Link href="/pdf-tools" className="text-link hub-section-link">
            View PDF Category →
          </Link>
        </div>
        <div className="grid-hub-cards">
          {PDF_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} className="hub-tool-card">
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="success" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 className="hub-card-title">{tool.title}</h3>
                <p className="hub-card-desc">{tool.desc}</p>
              </div>
              <span className="hub-card-launch">
                Open Tool <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Developer Tools Category */}
      <section className="doc-section">
        <div className="hub-section-header">
          <h2 className="hub-section-title">
            Developer Utilities
          </h2>
          <Link href="/developer-tools" className="text-link hub-section-link">
            View Developer Category →
          </Link>
        </div>
        <div className="grid-hub-cards">
          {DEV_TOOLS.map((tool, idx) => (
            <Link key={idx} href={tool.href} className="hub-tool-card">
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                </div>
                <h3 className="hub-card-title">{tool.title}</h3>
                <p className="hub-card-desc">{tool.desc}</p>
              </div>
              <span className="hub-card-launch">
                Open Tool <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
