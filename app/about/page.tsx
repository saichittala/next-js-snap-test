import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { ShieldCheck, Cpu, Lock, Sparkles, Zap, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About SnapImg — Client-First Private Image & PDF Suite",
  description:
    "Learn about SnapImg: our zero-storage privacy philosophy, high-performance in-browser WebAssembly architecture, and mission to deliver fast, free, private media tools.",
  alternates: {
    canonical: "https://snapimg.site/about",
  },
  openGraph: {
    title: "About SnapImg — Client-First Private Image & PDF Suite",
    description:
      "Learn about SnapImg: our zero-storage privacy philosophy, high-performance in-browser WebAssembly architecture, and mission to deliver fast, free, private media tools.",
    url: "https://snapimg.site/about",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill icon={<ShieldCheck size={14} />}>
            About SnapImg
          </Badge>
        </div>
        <h1>Empowering Media Creation with Uncompromising Privacy</h1>
        <p className="tool-header-desc">
          SnapImg is a modern, privacy-first image optimization and PDF editing platform built on the principle that your documents and media should remain strictly yours.
        </p>
      </header>

      <section className="doc-section">
        <h2>Our Mission</h2>
        <p>
          Every day, millions of creators, developers, designers, and business professionals upload sensitive invoices, personal photos, and proprietary graphic assets to free online utility websites. Traditional online tools upload your files to remote cloud servers, exposing your confidential data to third-party storage, network sniffing, and unauthorized AI training.
        </p>
        <p>
          SnapImg was engineered from the ground up to eliminate this privacy risk. By executing heavy computation directly inside your local web browser sandbox using modern WebAssembly, HTML5 Canvas, and client-side neural runtimes, we deliver workstation-class performance without your files ever leaving your physical device.
        </p>
      </section>

      <section className="doc-section">
        <h2>Core Architectural Pillars</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginTop: 16 }}>
          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <Lock size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>100% In-Browser Privacy</h3>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Files are loaded into memory buffers inside your browser. No server uploads, zero temporary cloud caches, and zero risk of remote data breaches.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <Cpu size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Hardware Acceleration</h3>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Utilizes multi-threaded Web Workers, SIMD instructions, and GPU shaders to compress high-res photography and render complex multi-page PDFs instantly.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <Sparkles size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Dual-Engine AI Intelligence</h3>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Combines edge-optimized neural models (BiRefNet segmentation & Remini-grade restoration) with universal in-browser client fallback so tools work seamlessly on any device.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <Zap size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Zero Paywalls or Artificial Delays</h3>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Full feature access without hidden subscription traps, mandatory account registration, watermarking, or deceptive countdown timers.
            </p>
          </div>
        </div>
      </section>

      <section className="doc-section">
        <h2>Technology Stack</h2>
        <p>
          SnapImg leverages state-of-the-art open-source software and open web standards:
        </p>
        <ul style={{ paddingLeft: 20, lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          <li><strong>Next.js & React 19:</strong> Fast, static HTML export providing instant navigation and Core Web Vitals excellence.</li>
          <li><strong>WebAssembly & Web Workers:</strong> Background parallel processing for high-volume batch image conversion and lossless compression.</li>
          <li><strong>PDF-Lib & PDF.js:</strong> Comprehensive vector document extraction, typography detection, and in-place document manipulation.</li>
          <li><strong>BiRefNet & Real-ESRGAN:</strong> Neural matting and multi-stage detail enhancement with on-device ONNX runtime fallback.</li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>Commitment to Transparency</h2>
        <p>
          We believe transparency is the bedrock of digital safety. Our file handling operations are documented in our <Link href="/security" style={{ color: "var(--brand)", textDecoration: "underline" }}>Security & Privacy Architecture</Link> and <Link href="/privacy-policy" style={{ color: "var(--brand)", textDecoration: "underline" }}>Privacy Policy</Link>.
        </p>
        <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/all-tools" className="btn-primary" style={{ padding: "10px 18px", borderRadius: 8, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
            Explore All Tools <ArrowRight size={16} />
          </Link>
          <Link href="/contact" style={{ padding: "10px 18px", borderRadius: 8, textDecoration: "none", border: "1px solid var(--border)", color: "var(--text-primary)", display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
            Contact Support
          </Link>
        </div>
      </section>
    </article>
  );
}
