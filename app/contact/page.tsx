import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { Mail, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us & Support | SnapImg",
  description:
    "Get in touch with the SnapImg team for technical support, feature requests, bug reports, and data privacy inquiries. We reply within 24 hours.",
  alternates: {
    canonical: "https://snapimg.site/contact",
  },
  openGraph: {
    title: "Contact Us & Support | SnapImg",
    description: "Get in touch with the SnapImg team for technical support, feature requests, bug reports, and data privacy inquiries.",
    url: "https://snapimg.site/contact",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill icon={<Mail size={14} />}>
            Help & Communication
          </Badge>
        </div>
        <h1>Contact Us & Technical Support</h1>
        <p className="tool-header-desc">
          Have a question, encountered an unexpected bug, or want to suggest a new tool feature? We are here to help.
        </p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, margin: "24px 0" }}>
        <div className="sidebar-card" style={{ padding: 24, border: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
            <Mail size={22} />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Direct Email Support</h3>
          </div>
          <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)", marginBottom: 12, lineHeight: 1.5 }}>
            For general inquiries, partnership opportunities, and technical questions:
          </p>
          <a
            href="mailto:support@snapimg.site"
            style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--brand)", textDecoration: "underline" }}
          >
            support@snapimg.site
          </a>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, color: "var(--text-muted)", fontSize: "0.82rem" }}>
            <Clock size={14} /> Typical response time: Under 24 business hours
          </div>
        </div>

        <div className="sidebar-card" style={{ padding: 24, border: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, color: "var(--brand)" }}>
            <ShieldCheck size={22} />
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>Data & Privacy Inquiries</h3>
          </div>
          <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)", marginBottom: 12, lineHeight: 1.5 }}>
            Inquiries regarding our zero-server data handling, privacy compliance, or regulatory questions:
          </p>
          <a
            href="mailto:privacy@snapimg.site"
            style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--brand)", textDecoration: "underline" }}
          >
            privacy@snapimg.site
          </a>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12, color: "var(--text-muted)", fontSize: "0.82rem" }}>
            <CheckCircle2 size={14} color="#10b981" /> No file records stored on servers
          </div>
        </div>
      </div>

      <section className="doc-section">
        <h2>Before You Reach Out</h2>
        <p>
          To help us resolve your technical questions as quickly as possible, please consider the following:
        </p>
        <ul style={{ paddingLeft: 20, lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          <li>
            <strong>Check our Knowledge Base:</strong> Answers to common questions regarding browser compatibility, memory limits, and conversion speeds are detailed in our <Link href="/faq" style={{ color: "var(--brand)", textDecoration: "underline" }}>Frequently Asked Questions</Link>.
          </li>
          <li>
            <strong>Reporting a Conversion or Rendering Bug:</strong> When reporting an issue, please mention your browser name and version (e.g. Chrome 122 on macOS, Safari on iOS 17) and the file format (e.g. 24MB PNG with alpha channel).
          </li>
          <li>
            <strong>Please Do Not Attach Sensitive Documents:</strong> SnapImg tools process files 100% inside your browser. Because email transmits files over public networks, please never email unencrypted confidential documents or personally identifiable records.
          </li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>Frequently Addressed Support Topics</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 16 }}>
          <div style={{ padding: "14px 18px", background: "var(--surface-muted, #f8fafc)", borderRadius: 10, border: "1px solid var(--border)" }}>
            <h4 style={{ margin: "0 0 6px 0", fontSize: "0.98rem", fontWeight: 700, color: "var(--text-primary)" }}>
              Why did an image conversion or PDF edit fail?
            </h4>
            <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Because operations execute on your device, very large images (&gt; 50MB) or corrupted PDF streams can occasionally exceed mobile browser memory limits. Closing background tabs or trying in a desktop browser resolves 99% of memory spikes.
            </p>
          </div>

          <div style={{ padding: "14px 18px", background: "var(--surface-muted, #f8fafc)", borderRadius: 10, border: "1px solid var(--border)" }}>
            <h4 style={{ margin: "0 0 6px 0", fontSize: "0.98rem", fontWeight: 700, color: "var(--text-primary)" }}>
              Is SnapImg free to use for commercial projects?
            </h4>
            <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Yes. All output files generated with SnapImg are free for personal and commercial usage without royalty claims or licensing fees. Review our <Link href="/terms" style={{ color: "var(--brand)", textDecoration: "underline" }}>Terms of Service</Link> for details.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
