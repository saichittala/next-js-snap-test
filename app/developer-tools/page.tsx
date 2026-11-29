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
    <article className="hub-page-container">
      <header className="doc-header centered">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill>
            Developer Category
          </Badge>
        </div>
        <h1>Free Online Developer Tools & Encoders</h1>
        <p className="tool-header-desc centered">
          Lightweight, zero-tracking web utilities designed to streamline your daily frontend, backend, and API engineering workflows.
        </p>
      </header>

      <section className="doc-section">
        <div className="grid-hub-cards">
          {TOOLS.map((tool, idx) => (
            <Link
              key={idx}
              href={tool.href}
              className="hub-tool-card"
            >
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                  {tool.badge && <Badge tone="info" size="sm" pill>{tool.badge}</Badge>}
                </div>
                <h3 className="hub-card-title">
                  {tool.title}
                </h3>
                <p className="hub-card-desc">
                  {tool.desc}
                </p>
              </div>
              <span className="hub-card-launch">
                Launch Tool <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
