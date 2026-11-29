import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { FileEdit, FileText, Camera, ImageIcon, FilePlus2, FileMinus2, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Free Online PDF Tools & Vector Editor | SnapImg",
  description:
    "Edit PDF text in-place with font matching, assemble images into PDFs, extract PDF pages as JPG/PNG, and merge or split documents with 100% in-browser privacy.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools",
  },
  openGraph: {
    title: "Free Online PDF Tools & Vector Editor | SnapImg",
    description: "Edit PDF text, convert, extract, merge, and split PDF documents with SnapImg.",
    url: "https://snapimg.site/pdf-tools",
    siteName: "SnapIMG",
    type: "website",
  },
};

const TOOLS = [
  {
    title: "Full-Featured PDF Text Editor",
    desc: "Edit existing text in-place with automatic font detection, sign contracts, redact sensitive data, and draw shapes.",
    href: "/pdf-editor",
    badge: "Vector Typography",
    icon: <FileEdit size={20} className="tool-icon-svg" />,
  },
  {
    title: "Images to PDF Converter",
    desc: "Combine multiple JPG, PNG, and WebP images into a single cohesive, high-resolution A4 PDF document.",
    href: "/convertpdf",
    icon: <FileText size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to JPG Extractor",
    desc: "Render and extract PDF pages into high-resolution, sharp JPEG images for easy sharing and presentation slides.",
    href: "/pdf-tools/pdf-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to PNG Converter",
    desc: "Convert multi-page PDF documents into crystal-clear lossless PNG images preserving fine vector lines and text.",
    href: "/pdf-tools/pdf-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Merge PDF Documents",
    desc: "Combine multiple PDF documents into a single unified file in your exact preferred order.",
    href: "/pdf-tools/merge-pdf",
    icon: <FilePlus2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Split PDF Pages",
    desc: "Extract specific page numbers or split a massive PDF document into independent separate files.",
    href: "/pdf-tools/split-pdf",
    icon: <FileMinus2 size={20} className="tool-icon-svg" />,
  },
];

export default function PdfToolsHubPage() {
  return (
    <article className="hub-page-container">
      <header className="doc-header centered">
        <div className="doc-badge-wrap">
          <Badge tone="success" size="sm" pill>
            PDF Category
          </Badge>
        </div>
        <h1>Free Online PDF Tools & Precision Editor</h1>
        <p className="tool-header-desc centered">
          Edit text in-place, assemble images into PDFs, extract pages as images, and merge or split documents with zero cloud uploads.
        </p>
      </header>

      <section className="doc-section">
        <div className="grid-hub-cards">
          {TOOLS.map((tool, idx) => (
            <Link
              key={idx}
              href={tool.href}
              className="hub-tool-card"
            >
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="success" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 className="hub-card-title">
                  {tool.title}
                </h3>
                <p className="hub-card-desc">
                  {tool.desc}
                </p>
              </div>
              <span className="hub-card-launch">
                Launch Tool <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="doc-section doc-section-divided">
        <h2>Educational PDF Guides</h2>
        <div className="grid-2-col">
          <Link href="/guides/pdf-optimization-guide" className="guide-link-card">
            <h4>Comprehensive PDF Management & Signing Guide</h4>
            <p>Best practices for editing vector typography, signing contracts safely, and reducing PDF file sizes.</p>
          </Link>
          <Link href="/security" className="guide-link-card">
            <h4>Why In-Browser PDF Processing Protects Your Business</h4>
            <p>Learn why legal counsel and financial institutions avoid cloud PDF tools to preserve non-disclosure integrity.</p>
          </Link>
        </div>
      </section>
    </article>
  );
}
