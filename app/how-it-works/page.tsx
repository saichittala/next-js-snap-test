import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { Cpu, ArrowRight, CheckCircle2, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "How SnapImg Works — Technical Architecture & In-Browser Processing",
  description:
    "Discover how SnapImg processes images, removes backgrounds, and edits PDFs entirely inside your web browser using HTML5 Canvas, WebAssembly, and local memory.",
  alternates: {
    canonical: "https://snapimg.site/how-it-works",
  },
  openGraph: {
    title: "How SnapImg Works — Technical Architecture & In-Browser Processing",
    description:
      "Discover how SnapImg processes images, removes backgrounds, and edits PDFs entirely inside your web browser.",
    url: "https://snapimg.site/how-it-works",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function HowItWorksPage() {
  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill icon={<Cpu size={14} />}>
            Under The Hood
          </Badge>
        </div>
        <h1>How SnapImg Works: Private, Local Media Processing</h1>
        <p className="tool-header-desc">
          Learn how SnapImg delivers workstation-class speed and absolute privacy by executing image algorithms and PDF modifications directly on your device.
        </p>
      </header>

      <section className="doc-section">
        <h2>The 3-Step Local Processing Pipeline</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, marginTop: 16 }}>
          <div className="sidebar-card" style={{ padding: 22, border: "1px solid var(--border)" }}>
            <span style={{ display: "inline-block", background: "var(--brand-subtle)", color: "var(--brand)", fontWeight: 800, fontSize: "0.85rem", padding: "4px 10px", borderRadius: 6, marginBottom: 12 }}>
              STEP 1
            </span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 8px 0" }}>In-Memory File Ingestion</h3>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              When you select or drop a file, the browser reads it directly into temporary memory buffers via HTML5 File and FileReader APIs. The data is never packaged into HTTP network payloads or uploaded to any remote server.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 22, border: "1px solid var(--border)" }}>
            <span style={{ display: "inline-block", background: "var(--brand-subtle)", color: "var(--brand)", fontWeight: 800, fontSize: "0.85rem", padding: "4px 10px", borderRadius: 6, marginBottom: 12 }}>
              STEP 2
            </span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 8px 0" }}>Hardware-Accelerated Execution</h3>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Operations run using your device&apos;s CPU and GPU cores. Web Workers perform parallel compression, WebAssembly manages color space quantization, and PDF-Lib manipulates vector document streams.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 22, border: "1px solid var(--border)" }}>
            <span style={{ display: "inline-block", background: "var(--brand-subtle)", color: "var(--brand)", fontWeight: 800, fontSize: "0.85rem", padding: "4px 10px", borderRadius: 6, marginBottom: 12 }}>
              STEP 3
            </span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 8px 0" }}>Direct Local Export & Purge</h3>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Processed files are saved directly to your Downloads folder through browser Blob URLs. Once completed or when the browser tab is closed, all allocated memory buffers are automatically purged by browser garbage collection.
            </p>
          </div>
        </div>
      </section>

      <section className="doc-section">
        <h2>Comparison: SnapImg vs Traditional Cloud Converters</h2>
        <div style={{ overflowX: "auto", margin: "16px 0" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "var(--surface-muted, #f8fafc)", borderBottom: "2px solid var(--border)" }}>
                <th style={{ padding: "12px 14px" }}>Architecture Feature</th>
                <th style={{ padding: "12px 14px", color: "var(--brand)" }}>SnapImg (Client-First)</th>
                <th style={{ padding: "12px 14px", color: "var(--text-muted)" }}>Traditional Online Converters</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>File Upload Required?</td>
                <td style={{ padding: "12px 14px", color: "#10b981", fontWeight: 600 }}>
                  <CheckCircle2 size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Never (100% in-browser)
                </td>
                <td style={{ padding: "12px 14px", color: "#ef4444" }}>
                  <XCircle size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Always uploaded to third-party server
                </td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>Data Retention & Storage</td>
                <td style={{ padding: "12px 14px", color: "#10b981", fontWeight: 600 }}>
                  <CheckCircle2 size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  0 seconds (Zero storage)
                </td>
                <td style={{ padding: "12px 14px", color: "#ef4444" }}>
                  <XCircle size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Retained in remote server queue for 1–24 hours
                </td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>Third-Party Snooping Risk</td>
                <td style={{ padding: "12px 14px", color: "#10b981", fontWeight: 600 }}>
                  <CheckCircle2 size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Zero (Never crosses public network)
                </td>
                <td style={{ padding: "12px 14px", color: "#ef4444" }}>
                  <XCircle size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  High (Transit over web & remote cloud access)
                </td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>Conversion Latency</td>
                <td style={{ padding: "12px 14px", color: "#10b981", fontWeight: 600 }}>
                  <CheckCircle2 size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Instant (No upload/download waiting time)
                </td>
                <td style={{ padding: "12px 14px", color: "#ef4444" }}>
                  <XCircle size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Slow (Bound to upload network bandwidth)
                </td>
              </tr>
              <tr>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>Confidential Document Safety</td>
                <td style={{ padding: "12px 14px", color: "#10b981", fontWeight: 600 }}>
                  <CheckCircle2 size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Full GDPR, HIPAA & NDA compliance
                </td>
                <td style={{ padding: "12px 14px", color: "#ef4444" }}>
                  <XCircle size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  Potentially breaches company confidentiality policies
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="doc-section">
        <h2>Supported Browser Capabilities</h2>
        <p>
          SnapImg operates seamlessly across all major modern desktop and mobile browsers supporting ECMAScript 2020 and HTML5 Canvas standards, including Google Chrome, Apple Safari (iOS & macOS), Mozilla Firefox, Microsoft Edge, and Opera.
        </p>
        <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/all-tools" className="btn-primary" style={{ padding: "10px 18px", borderRadius: 8, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
            Start Using SnapImg <ArrowRight size={16} />
          </Link>
          <Link href="/security" style={{ padding: "10px 18px", borderRadius: 8, textDecoration: "none", border: "1px solid var(--border)", color: "var(--text-primary)", display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
            Read Security Whitepaper
          </Link>
        </div>
      </section>
    </article>
  );
}
