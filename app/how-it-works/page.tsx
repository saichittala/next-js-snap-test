import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { Cpu, CheckCircle2, XCircle, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "How SnapImg Works — Zero-Storage In-Browser Media Processing",
  description:
    "Learn how SnapImg delivers fast, private media compression and conversion directly in your browser using WebAssembly, HTML5 Canvas, and modern Web Workers.",
  alternates: {
    canonical: "https://snapimg.site/how-it-works",
  },
  openGraph: {
    title: "How SnapImg Works — Zero-Storage In-Browser Media Processing",
    description: "Learn how SnapImg processes images and PDFs client-side without cloud uploads.",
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
            Client-Side Architecture
          </Badge>
        </div>
        <h1>How SnapImg Works: Private, Local Media Processing</h1>
        <p className="tool-header-desc">
          Learn how SnapImg delivers workstation-class speed and absolute privacy by executing image algorithms and PDF modifications directly on your device.
        </p>
      </header>

      <section className="doc-section">
        <h2>The 3-Step Local Processing Pipeline</h2>
        <div className="tool-steps-grid">
          <div className="tool-step-card">
            <span className="tool-step-badge">
              STEP 1
            </span>
            <h3 className="hub-card-title">In-Memory File Ingestion</h3>
            <p className="contact-desc">
              When you select or drop a file, the browser reads it directly into temporary memory buffers via HTML5 File and FileReader APIs. The data is never packaged into HTTP network payloads or uploaded to any remote server.
            </p>
          </div>

          <div className="tool-step-card">
            <span className="tool-step-badge">
              STEP 2
            </span>
            <h3 className="hub-card-title">Hardware-Accelerated Execution</h3>
            <p className="contact-desc">
              Operations run using your device&apos;s CPU and GPU cores. Web Workers perform parallel compression, WebAssembly manages color space quantization, and PDF-Lib manipulates vector document streams.
            </p>
          </div>

          <div className="tool-step-card">
            <span className="tool-step-badge">
              STEP 3
            </span>
            <h3 className="hub-card-title">Direct Local Export & Purge</h3>
            <p className="contact-desc">
              Processed files are saved directly to your Downloads folder through browser Blob URLs. Once completed or when the browser tab is closed, all allocated memory buffers are automatically purged by browser garbage collection.
            </p>
          </div>
        </div>
      </section>

      <section className="doc-section">
        <h2>Comparison: SnapImg vs Traditional Cloud Converters</h2>
        <div className="tool-table-container">
          <table className="tool-specs-table">
            <thead>
              <tr>
                <th>Architecture Feature</th>
                <th className="text-brand">SnapImg (Client-First)</th>
                <th>Traditional Online Converters</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>File Upload Required?</strong></td>
                <td className="text-success">
                  <CheckCircle2 size={16} className="notice-icon" />
                  Never (100% in-browser)
                </td>
                <td className="text-danger">
                  <XCircle size={16} className="notice-icon" />
                  Always uploaded to third-party server
                </td>
              </tr>
              <tr>
                <td><strong>Data Retention & Storage</strong></td>
                <td className="text-success">
                  <CheckCircle2 size={16} className="notice-icon" />
                  0 seconds (Zero storage)
                </td>
                <td className="text-danger">
                  <XCircle size={16} className="notice-icon" />
                  Retained in remote server queue for 1–24 hours
                </td>
              </tr>
              <tr>
                <td><strong>Third-Party Snooping Risk</strong></td>
                <td className="text-success">
                  <CheckCircle2 size={16} className="notice-icon" />
                  Zero (Never crosses public network)
                </td>
                <td className="text-danger">
                  <XCircle size={16} className="notice-icon" />
                  High (Transit over web & remote cloud access)
                </td>
              </tr>
              <tr>
                <td><strong>Conversion Latency</strong></td>
                <td className="text-success">
                  <CheckCircle2 size={16} className="notice-icon" />
                  Instant (No upload/download waiting time)
                </td>
                <td className="text-danger">
                  <XCircle size={16} className="notice-icon" />
                  Slow (Bound to upload network bandwidth)
                </td>
              </tr>
              <tr>
                <td><strong>Confidential Document Safety</strong></td>
                <td className="text-success">
                  <CheckCircle2 size={16} className="notice-icon" />
                  Full GDPR, HIPAA & NDA compliance
                </td>
                <td className="text-danger">
                  <XCircle size={16} className="notice-icon" />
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
        <div className="wrap-actions-row">
          <Link href="/all-tools">
            <Button variant="primary" size="md">
              Start Using SnapImg <ArrowRight size={16} />
            </Button>
          </Link>
          <Link href="/security">
            <Button variant="secondary" size="md">
              Read Security Whitepaper
            </Button>
          </Link>
        </div>
      </section>
    </article>
  );
}
