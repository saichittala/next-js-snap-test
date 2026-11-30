import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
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
        <div className="grid-2-col">
          <div className="contact-card">
            <div className="contact-icon-title">
              <Lock size={20} />
              <h3>100% In-Browser Privacy</h3>
            </div>
            <p className="contact-desc">
              Files are loaded into memory buffers inside your browser. No server uploads, zero temporary cloud caches, and zero risk of remote data breaches.
            </p>
          </div>

          <div className="contact-card">
            <div className="contact-icon-title">
              <Cpu size={20} />
              <h3>Hardware Acceleration</h3>
            </div>
            <p className="contact-desc">
              Utilizes multi-threaded Web Workers, SIMD instructions, and GPU shaders to compress high-res photography and render complex multi-page PDFs instantly.
            </p>
          </div>

          <div className="contact-card">
            <div className="contact-icon-title">
              <Sparkles size={20} />
              <h3>Dual-Engine AI Intelligence</h3>
            </div>
            <p className="contact-desc">
              Combines advanced AI segmentation and studio-grade photo restoration with universal in-browser client processing so tools work seamlessly on any device.
            </p>
          </div>

          <div className="contact-card">
            <div className="contact-icon-title">
              <Zap size={20} />
              <h3>Zero Paywalls or Artificial Delays</h3>
            </div>
            <p className="contact-desc">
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
        <ul className="doc-bullet-list">
          <li><strong>Next.js & React 19:</strong> Fast, static HTML export providing instant navigation and Core Web Vitals excellence.</li>
          <li><strong>WebAssembly & Web Workers:</strong> Background parallel processing for high-volume batch image conversion and lossless compression.</li>
          <li><strong>PDF-Lib & PDF.js:</strong> Comprehensive vector document extraction, typography detection, and in-place document manipulation.</li>
          <li><strong>AI Vision Engine:</strong> High-precision background matting and multi-stage detail enhancement with on-device runtime processing.</li>
        </ul>
      </section>

      <section className="doc-section doc-section-divided">
        <h2>Commitment to Transparency</h2>
        <p>
          We believe transparency is the bedrock of digital safety. Our file handling operations are documented in our <Link href="/security" className="text-link">Security & Privacy Architecture</Link> and <Link href="/privacy-policy" className="text-link">Privacy Policy</Link>.
        </p>
        <div className="wrap-actions-row">
          <Link href="/all-tools">
            <Button variant="primary" size="md">
              Explore All Tools <ArrowRight size={16} />
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="secondary" size="md">
              Contact Support
            </Button>
          </Link>
        </div>
      </section>
    </article>
  );
}
