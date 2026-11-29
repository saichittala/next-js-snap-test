import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { ShieldCheck, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Acceptable Use Policy | SnapImg",
  description:
    "Acceptable use guidelines, copyright standards, prohibited activities, and terms for utilizing SnapImg online media processing tools.",
  alternates: {
    canonical: "https://snapimg.site/acceptable-use",
  },
  openGraph: {
    title: "Acceptable Use Policy | SnapImg",
    description: "Guidelines and acceptable use terms for SnapImg online tools.",
    url: "https://snapimg.site/acceptable-use",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function AcceptableUsePage() {
  const currentYear = new Date().getFullYear();

  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill icon={<ShieldCheck size={14} />}>
            Platform Guidelines
          </Badge>
        </div>
        <h1>Acceptable Use Policy</h1>
        <p className="tool-header-desc">
          Last updated: {currentYear} • Standards and responsible use requirements for all users of the SnapImg platform.
        </p>
      </header>

      <section className="doc-section">
        <h2>1. Purpose and Scope</h2>
        <p>
          This Acceptable Use Policy outlines the rules governing your access to and use of SnapImg (&quot;the Service&quot;). By accessing our website, tools, or APIs, you agree to comply with this policy and our <Link href="/terms" style={{ color: "var(--brand)", textDecoration: "underline" }}>Terms of Service</Link>.
        </p>
      </section>

      <section className="doc-section">
        <h2>2. Lawful and Permitted Use</h2>
        <p>
          You may use SnapImg solely for legitimate, lawful personal and professional purposes. You are authorized to:
        </p>
        <ul style={{ paddingLeft: 20, lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          <li>Compress, convert, and optimize images that you own or for which you have received lawful distribution rights.</li>
          <li>Edit, redact, annotate, and sign PDF contracts, invoices, and resumes in accordance with applicable laws.</li>
          <li>Integrate outputs into personal portfolios, client deliverables, commercial marketing websites, and digital publications.</li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>3. Prohibited Activities</h2>
        <p>
          You agree not to use SnapImg for any of the following prohibited purposes:
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", background: "var(--surface-muted, #f8fafc)", borderRadius: 10, border: "1px solid var(--border)" }}>
            <XCircle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ display: "block", color: "var(--text-primary)", fontSize: "0.95rem", marginBottom: 2 }}>Infringing Intellectual Property:</strong>
              <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                Uploading, converting, or modifying images, copyrighted photographs, trademarked vector artwork, or proprietary trade documents without authorization from the copyright holder.
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", background: "var(--surface-muted, #f8fafc)", borderRadius: 10, border: "1px solid var(--border)" }}>
            <XCircle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ display: "block", color: "var(--text-primary)", fontSize: "0.95rem", marginBottom: 2 }}>Malicious Payloads & System Probing:</strong>
              <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                Attempting to inject cross-site scripting (XSS), macro exploits, buffer overflows, or malicious binary code inside image metadata or PDF streams.
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", background: "var(--surface-muted, #f8fafc)", borderRadius: 10, border: "1px solid var(--border)" }}>
            <XCircle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ display: "block", color: "var(--text-primary)", fontSize: "0.95rem", marginBottom: 2 }}>Automated Scraping & Service Abuse:</strong>
              <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                Executing automated bots, crawlers, or high-concurrency scrapers designed to circumvent UI protections, overload static hosting infrastructure, or bypass advertising and security boundaries.
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", background: "var(--surface-muted, #f8fafc)", borderRadius: 10, border: "1px solid var(--border)" }}>
            <XCircle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ display: "block", color: "var(--text-primary)", fontSize: "0.95rem", marginBottom: 2 }}>Illegal or Harmful Content:</strong>
              <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                Processing abusive, defamatory, harassing, non-consensual sexually explicit content, or material that promotes violence or unlawful acts.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="doc-section">
        <h2>4. Copyright Infringement & DMCA Notices</h2>
        <p>
          SnapImg respects intellectual property rights. Because files are processed client-side within user browsers and are not hosted or publicly served on our infrastructure, SnapImg does not host, index, or distribute user files.
        </p>
        <p>
          However, if you believe that any web content, guide, or visual asset on our site infringes your copyrighted work, please submit a formal DMCA notice to <a href="mailto:support@snapimg.site" style={{ color: "var(--brand)", textDecoration: "underline" }}>support@snapimg.site</a> with sufficient identification of the copyrighted work.
        </p>
      </section>

      <section className="doc-section">
        <h2>5. Policy Violations and Enforcement</h2>
        <p>
          SnapImg reserves the right to block IP addresses, rate-limit automated requests, or restrict access to any user found violating this Acceptable Use Policy without prior notice.
        </p>
      </section>
    </article>
  );
}
