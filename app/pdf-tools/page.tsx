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
    <article className="doc-page-container" style={{ width: "var(--readable-width, 1080px)", maxWidth: "calc(100% - 32px)" }}>
      <header className="doc-header" style={{ textAlign: "center", marginBottom: 36 }}>
        <div className="doc-badge-wrap">
          <Badge tone="success" size="sm" pill>
            PDF Category
          </Badge>
        </div>
        <h1>Free Online PDF Tools & Precision Editor</h1>
        <p className="tool-header-desc" style={{ maxWidth: 640, margin: "10px auto 0" }}>
          Edit text in-place, assemble images into PDFs, extract pages as images, and merge or split documents with zero cloud uploads.
        </p>
      </header>

      <section className="doc-section">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {TOOLS.map((tool, idx) => (
            <Link
              key={idx}
              href={tool.href}
              style={{
                padding: 22,
                border: "1px solid var(--border)",
                borderRadius: 16,
                background: "var(--surface)",
                textDecoration: "none",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: "transform 0.15s ease, border-color 0.15s ease",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div className="studio-stage-icon-box" style={{ width: 38, height: 38, borderRadius: 10 }}>
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="success" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 6px 0", color: "var(--text-primary)" }}>
                  {tool.title}
                </h3>
                <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
                  {tool.desc}
                </p>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 16, color: "var(--brand)", fontSize: "0.85rem", fontWeight: 600 }}>
                Launch Tool <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="doc-section" style={{ marginTop: 44, borderTop: "1px solid var(--border)", paddingTop: 32 }}>
        <h2>Educational PDF Guides</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginTop: 14 }}>
          <Link href="/guides/pdf-optimization-guide" style={{ padding: 18, border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)", textDecoration: "none" }}>
            <h4 style={{ margin: "0 0 6px 0", color: "var(--text-primary)", fontSize: "0.98rem", fontWeight: 700 }}>Comprehensive PDF Management & Signing Guide</h4>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: 1.4 }}>Best practices for editing vector typography, signing contracts safely, and reducing PDF file sizes.</p>
          </Link>
          <Link href="/security" style={{ padding: 18, border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)", textDecoration: "none" }}>
            <h4 style={{ margin: "0 0 6px 0", color: "var(--text-primary)", fontSize: "0.98rem", fontWeight: 700 }}>Why In-Browser PDF Processing Protects Your Business</h4>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: 1.4 }}>Learn why legal counsel and financial institutions avoid cloud PDF tools to preserve non-disclosure integrity.</p>
          </Link>
        </div>
      </section>
    </article>
  );
}
