import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { Code2, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Free Online Developer Tools & Code Utilities | SnapImg",
  description:
    "Fast, private in-browser utilities for developers: JSON Formatter & Validator, Base64 Encoder/Decoder, and Image to Data URI converter.",
  alternates: {
    canonical: "https://snapimg.site/developer-tools",
  },
  openGraph: {
    title: "Free Online Developer Tools & Code Utilities | SnapImg",
    description: "Fast, private in-browser utilities for developers with SnapImg.",
    url: "https://snapimg.site/developer-tools",
    siteName: "SnapIMG",
    type: "website",
  },
};

const TOOLS = [
  {
    title: "JSON Formatter & Validator",
    desc: "Prettify, minify, syntax-highlight, and validate JSON payloads with instant error line tracking and zero tracking telemetry.",
    href: "/developer-tools/json-formatter",
    badge: "Fast & Private",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Base64 Encoder & Decoder",
    desc: "Convert text strings and binary files to and from RFC 4648 standard Base64 representation with full UTF-8 support.",
    href: "/developer-tools/base64-encoder",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image to Base64 Data URI",
    desc: "Encode local images into inline Data URI base64 strings ready to paste into HTML img tags or CSS background properties.",
    href: "/image-tools/image-to-base64",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
];

export default function DevToolsHubPage() {
  return (
    <article className="doc-page-container" style={{ width: "var(--readable-width, 1080px)", maxWidth: "calc(100% - 32px)" }}>
      <header className="doc-header" style={{ textAlign: "center", marginBottom: 36 }}>
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill>
            Developer Category
          </Badge>
        </div>
        <h1>Free Online Developer Tools & Encoders</h1>
        <p className="tool-header-desc" style={{ maxWidth: 640, margin: "10px auto 0" }}>
          Lightweight, zero-tracking web utilities designed to streamline your daily frontend, backend, and API engineering workflows.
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
    </article>
  );
}
