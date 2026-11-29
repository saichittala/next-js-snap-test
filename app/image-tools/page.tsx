import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { ImageIcon, Camera, Zap, Crop, Layers, Minimize2, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Free Online Image Tools & Converters | SnapImg",
  description:
    "Compress, convert, and optimize images online for free. Convert JPG, PNG, WebP, SVG, and resize images with zero server uploads and 100% privacy.",
  alternates: {
    canonical: "https://snapimg.site/image-tools",
  },
  openGraph: {
    title: "Free Online Image Tools & Converters | SnapImg",
    description: "Compress, convert, and optimize images online for free with SnapImg.",
    url: "https://snapimg.site/image-tools",
    siteName: "SnapIMG",
    type: "website",
  },
};

const TOOLS = [
  {
    title: "Image Compressor",
    desc: "Compress PNG, JPG, and WebP files with precision quality controls and instant bulk ZIP downloads.",
    href: "/compressimages",
    badge: "Most Popular",
    icon: <Minimize2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to PNG",
    desc: "Convert JPG, WebP, and GIF images to high-fidelity 24-bit lossless PNG format with transparent backgrounds.",
    href: "/convertpng",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to JPG",
    desc: "Transform PNG, WebP, SVG, and other graphic formats into lightweight, standard JPEG images.",
    href: "/convertjpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to WebP",
    desc: "Generate modern WebP images with superior compression and full transparency support for fast web delivery.",
    href: "/convertwebp",
    badge: "Web Performance",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to PNG Converter",
    desc: "Lossless conversion of JPG photos to PNG format, ideal for graphics editing and transparency addition.",
    href: "/image-tools/jpg-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "PNG to JPG Converter",
    desc: "Quickly convert transparent or uncompressed PNG files into compact JPG files for faster sharing.",
    href: "/image-tools/png-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to WebP Converter",
    desc: "Convert heavy JPG photos into lightweight Google WebP images for optimal SEO and Core Web Vitals.",
    href: "/image-tools/jpg-to-webp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "SVG to PNG Rasterizer",
    desc: "Render XML-based SVG vector graphics into pixel-crisp PNG images at customizable dimensions.",
    href: "/image-tools/svg-to-png",
    icon: <Layers size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image Resizer",
    desc: "Scale image dimensions in pixels or percentages with aspect ratio lock and high-quality filtering.",
    href: "/image-tools/image-resizer",
    icon: <Crop size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image to Base64 Encoder",
    desc: "Encode your image into a Data URI base64 string for direct inline embedding in HTML/CSS.",
    href: "/image-tools/image-to-base64",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
];

export default function ImageToolsHubPage() {
  return (
    <article className="doc-page-container" style={{ width: "var(--readable-width, 1080px)", maxWidth: "calc(100% - 32px)" }}>
      <header className="doc-header" style={{ textAlign: "center", marginBottom: 36 }}>
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill>
            Image Category
          </Badge>
        </div>
        <h1>Free Online Image Tools & Converters</h1>
        <p className="tool-header-desc" style={{ maxWidth: 640, margin: "10px auto 0" }}>
          Lossless format converters, high-efficiency image compressors, and graphic utilities. Fast, batch-ready, and 100% private in your browser.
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
                  {tool.badge && <Badge tone="info" size="sm" pill>{tool.badge}</Badge>}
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
        <h2>Educational Image Guides</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginTop: 14 }}>
          <Link href="/guides/image-format-guide" style={{ padding: 18, border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)", textDecoration: "none" }}>
            <h4 style={{ margin: "0 0 6px 0", color: "var(--text-primary)", fontSize: "0.98rem", fontWeight: 700 }}>Image Format Guide: JPG vs PNG vs WebP vs AVIF</h4>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: 1.4 }}>Discover when to choose lossy JPEG, transparent PNG, or modern WebP for web performance.</p>
          </Link>
          <Link href="/guides/image-optimization-guide" style={{ padding: 18, border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)", textDecoration: "none" }}>
            <h4 style={{ margin: "0 0 6px 0", color: "var(--text-primary)", fontSize: "0.98rem", fontWeight: 700 }}>Website Image Optimization Guide</h4>
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.84rem", lineHeight: 1.4 }}>Actionable strategies to boost Google PageSpeed scores, reduce bounce rates, and improve SEO.</p>
          </Link>
        </div>
      </section>
    </article>
  );
}
