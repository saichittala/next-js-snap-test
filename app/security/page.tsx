import type { Metadata } from "next";
import { Badge } from "@/components/arc/badge/badge";
import { ShieldCheck, Lock, ServerOff, DatabaseZap, FileCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Security & Data Processing Architecture | SnapImg",
  description:
    "Comprehensive overview of SnapImg's Zero-Server data handling architecture, client-side memory sandboxing, and compliance with privacy regulations.",
  alternates: {
    canonical: "https://snapimg.site/security",
  },
  openGraph: {
    title: "Security & Data Processing Architecture | SnapImg",
    description: "Detailed overview of SnapImg's Zero-Server data handling architecture and security.",
    url: "https://snapimg.site/security",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function SecurityPage() {
  const currentYear = new Date().getFullYear();

  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="success" size="sm" pill icon={<ShieldCheck size={14} />}>
            Security Whitepaper
          </Badge>
        </div>
        <h1>Security, Data Processing & File Handling Architecture</h1>
        <p className="tool-header-desc">
          Last revised: {currentYear} • A detailed technical disclosure of how SnapImg protects your privacy by design.
        </p>
      </header>

      <section className="doc-section">
        <h2>1. The Zero-Storage Architecture</h2>
        <p>
          Unlike conventional media and conversion platforms that require uploading user files to central cloud repositories (such as AWS S3 or Google Cloud Storage), SnapImg operates under a strict <strong>Zero-Storage Architecture</strong>.
        </p>
        <p>
          When you perform file actions—including image compression, format conversion, PDF text editing, or background removal—all computing operations take place exclusively in volatile browser RAM via modern WebAssembly and Canvas APIs. No file payloads, raw bitmaps, or extracted vector streams are ever transmitted over the network or saved to remote databases.
        </p>
      </section>

      <section className="doc-section">
        <h2>2. Technical Isolation & Sandboxing</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18, marginTop: 16 }}>
          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <ServerOff size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0 }}>Zero Server Ingestion</h3>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              All transformation logic runs within your browser&apos;s isolated execution sandbox. Network inspectors can verify that zero outbound multipart file uploads occur during document conversion.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <DatabaseZap size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0 }}>Instant Memory Purge</h3>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              Object URLs and typed byte arrays are released immediately upon completion or when you navigate away from the page. Browser garbage collection reclaims all memory buffers instantly.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <Lock size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0 }}>HTTPS Transit Security</h3>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              All static assets, WebAssembly compilation modules, and site code are served with TLS 1.3 encryption, Strict-Transport-Security headers, and hardened Content Security Policies.
            </p>
          </div>

          <div className="sidebar-card" style={{ padding: 20, border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
              <FileCheck size={20} />
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0 }}>No AI Model Training</h3>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
              We never use your uploaded artwork, personal photographs, or confidential PDF records to train, fine-tune, or validate generative AI models.
            </p>
          </div>
        </div>
      </section>

      <section className="doc-section">
        <h2>3. Regulatory & Privacy Compliance</h2>
        <p>
          Because SnapImg acts purely as a local execution utility without retaining personal information:
        </p>
        <ul style={{ paddingLeft: 20, lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          <li>
            <strong>GDPR & UK DPA:</strong> Under the General Data Protection Regulation, SnapImg qualifies as a client-side processor where data controllership remains entirely with the user on their local device.
          </li>
          <li>
            <strong>Confidentiality & Non-Disclosure (NDA):</strong> Legal counsel and corporate enterprises can safely redact and convert non-public documents knowing files never transit third-party infrastructure.
          </li>
          <li>
            <strong>HIPAA & FERPA Compatibility:</strong> Because healthcare records and student documents are never collected, stored, or distributed to remote servers, local processing avoids creating breach liability.
          </li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>4. Independent Verification</h2>
        <p>
          We encourage privacy researchers and technical audits to inspect our network traffic. Open your browser&apos;s Developer Tools (F12 or Cmd+Opt+I), navigate to the <strong>Network</strong> tab, drop an image into any SnapImg tool, and observe that no image bytes or documents are transmitted over the wire.
        </p>
        <p>
          For specific compliance questions or vulnerability reporting, contact our security team at <a href="mailto:privacy@snapimg.site" style={{ color: "var(--brand)", textDecoration: "underline" }}>privacy@snapimg.site</a>.
        </p>
      </section>
    </article>
  );
}
