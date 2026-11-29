"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Wrench,
} from "lucide-react";

export type ToolFeatureInput = string | { title: string; description?: string; desc?: string; icon?: React.ReactNode };
export type ToolUseCaseInput = { title: string; description?: string; desc?: string };
export type ToolFaqInput = { q: string; a: string };
export type RelatedToolInput = { name: string; href: string; description?: string; desc?: string; badge?: string };
export type ToolSpecInput = { label: string; value: string };
export type TroubleshootingInput = string | { title: string; solution: string };

export interface ToolSeoContentProps {
  toolName: string;
  category: "Image Tools" | "PDF Tools" | "Developer Tools" | "AI Studio";
  description: string;
  inputFormats: string[];
  outputFormats: string[];
  maxFileSize: string;
  processingMode?: string;
  howToSteps: { step: string; instruction: string }[];
  features: ToolFeatureInput[];
  useCases: ToolUseCaseInput[];
  faqs?: ToolFaqInput[];
  faqItems?: ToolFaqInput[];
  relatedTools: RelatedToolInput[];
  specifications?: ToolSpecInput[];
  troubleshootingTips?: TroubleshootingInput[];
  proTips?: string[];
}

export default function ToolSeoContent({
  toolName,
  category,
  description,
  inputFormats,
  outputFormats,
  maxFileSize,
  processingMode = "100% In-Browser Private (Client-Side)",
  howToSteps,
  features,
  useCases,
  faqs,
  faqItems,
  relatedTools,
  specifications,
  troubleshootingTips,
  proTips,
}: ToolSeoContentProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const normalizedFeatures = features.map((f, i) => {
    if (typeof f === "string") {
      return { title: `Feature ${i + 1}`, description: f, icon: undefined };
    }
    return { title: f.title, description: f.description || f.desc || "", icon: f.icon };
  });

  const normalizedUseCases = useCases.map((u) => ({
    title: u.title,
    description: u.description || u.desc || "",
  }));

  const allFaqs = faqs || faqItems || [];

  const normalizedRelated = relatedTools.map((r) => ({
    name: r.name,
    href: r.href,
    description: r.description || r.desc || "",
    badge: r.badge,
  }));

  const combinedTroubleshooting = [
    ...(proTips || []).map((p) => (typeof p === "string" ? { title: "Tip", solution: p } : p)),
    ...(troubleshootingTips || []).map((t) => (typeof t === "string" ? { title: "Tip", solution: t } : t)),
  ];

  return (
    <section className="tool-seo-container" style={{ marginTop: 48 }}>
      {/* 1. Key Benefits & Features Grid */}
      <div className="tool-seo-section">
        <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 32px" }}>
          <span style={{ fontSize: "0.82rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--brand)" }}>
            Why Choose SnapImg
          </span>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, margin: "8px 0", color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
            Key Benefits of our {toolName}
          </h2>
          <p style={{ fontSize: "0.95rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
            {description}
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
          {normalizedFeatures.map((feat, i) => (
            <div
              key={i}
              className="sidebar-card"
              style={{
                padding: 24,
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-20, 20px)",
                background: "var(--surface)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, color: "var(--brand)" }}>
                {feat.icon || <Sparkles size={20} />}
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, margin: 0, color: "var(--text-primary)" }}>
                  {feat.title}
                </h3>
              </div>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.5 }}>
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Step-by-Step Instructions */}
      <div className="tool-seo-section" style={{ marginTop: 48, background: "var(--surface-muted, #f8fafc)", padding: "36px 28px", borderRadius: "var(--radius-24, 24px)", border: "1px solid var(--border)" }}>
        <h2 style={{ fontSize: "1.45rem", fontWeight: 800, margin: "0 0 20px 0", color: "var(--text-primary)", textAlign: "center" }}>
          How to Use the {toolName} in 3 Simple Steps
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {howToSteps.map((s, idx) => (
            <div key={idx} style={{ background: "var(--surface)", padding: 22, borderRadius: 16, border: "1px solid var(--border)" }}>
              <div style={{ display: "inline-block", background: "var(--brand-subtle)", color: "var(--brand)", fontWeight: 800, fontSize: "0.85rem", padding: "4px 10px", borderRadius: 8, marginBottom: 10 }}>
                {s.step}
              </div>
              <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--text-primary)", lineHeight: 1.5, fontWeight: 500 }}>
                {s.instruction}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Technical Specifications Table */}
      <div className="tool-seo-section" style={{ marginTop: 48 }}>
        <h2 style={{ fontSize: "1.45rem", fontWeight: 800, margin: "0 0 16px 0", color: "var(--text-primary)" }}>
          Technical Specifications
        </h2>
        <div style={{ overflowX: "auto", border: "1px solid var(--border)", borderRadius: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", textAlign: "left" }}>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
                <td style={{ padding: "12px 18px", fontWeight: 600, width: "30%", color: "var(--text-secondary)" }}>Tool Category</td>
                <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-primary)" }}>{category}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-muted, #f8fafc)" }}>
                <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary)" }}>Supported Inputs</td>
                <td style={{ padding: "12px 18px", color: "var(--text-primary)" }}>{inputFormats.join(", ")}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
                <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary)" }}>Supported Outputs</td>
                <td style={{ padding: "12px 18px", color: "var(--text-primary)" }}>{outputFormats.join(", ")}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-muted, #f8fafc)" }}>
                <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary)" }}>Maximum File Size</td>
                <td style={{ padding: "12px 18px", color: "var(--text-primary)" }}>{maxFileSize}</td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
                <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary)" }}>Privacy & Security</td>
                <td style={{ padding: "12px 18px", color: "#10b981", fontWeight: 600 }}>
                  <ShieldCheck size={16} style={{ display: "inline", verticalAlign: -3, marginRight: 6 }} />
                  {processingMode}
                </td>
              </tr>
              {specifications && specifications.map((spec, sIdx) => (
                <tr key={sIdx} style={{ borderBottom: "1px solid var(--border)", background: sIdx % 2 === 0 ? "var(--surface-muted, #f8fafc)" : "var(--surface)" }}>
                  <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary)" }}>{spec.label}</td>
                  <td style={{ padding: "12px 18px", color: "var(--text-primary)" }}>{spec.value}</td>
                </tr>
              ))}
              <tr style={{ background: "var(--surface-muted, #f8fafc)" }}>
                <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary)" }}>Browser Compatibility</td>
                <td style={{ padding: "12px 18px", color: "var(--text-primary)" }}>Chrome, Safari, Edge, Firefox, iOS, Android</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Practical Use Cases & Troubleshooting */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, marginTop: 48 }}>
        <div className="sidebar-card" style={{ padding: 26, border: "1px solid var(--border)" }}>
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: "0 0 14px 0", color: "var(--text-primary)" }}>
            Practical Use Cases
          </h3>
          <ul style={{ paddingLeft: 18, margin: 0, display: "flex", flexDirection: "column", gap: 10, fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
            {normalizedUseCases.map((u, i) => (
              <li key={i}>
                <strong style={{ color: "var(--text-primary)" }}>{u.title}:</strong> {u.description}
              </li>
            ))}
          </ul>
        </div>

        {combinedTroubleshooting.length > 0 && (
          <div className="sidebar-card" style={{ padding: 26, border: "1px solid var(--border)" }}>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, margin: "0 0 14px 0", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Wrench size={18} color="#2563eb" /> Troubleshooting & Pro Tips
            </h3>
            <ul style={{ paddingLeft: 18, margin: 0, display: "flex", flexDirection: "column", gap: 10, fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
              {combinedTroubleshooting.map((tip, i) => (
                <li key={i}>
                  <strong style={{ color: "var(--text-primary)" }}>{tip.title}:</strong> {tip.solution}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 5. FAQs Accordion */}
      {allFaqs.length > 0 && (
        <div className="tool-seo-section" style={{ marginTop: 48 }}>
          <h2 style={{ fontSize: "1.45rem", fontWeight: 800, margin: "0 0 20px 0", color: "var(--text-primary)" }}>
            Frequently Asked Questions
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {allFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 14,
                    background: "var(--surface)",
                    overflow: "hidden",
                    transition: "all 0.15s ease",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "16px 20px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: "0.95rem",
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      gap: 16,
                    }}
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp size={18} color="var(--brand)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                  </button>
                  {isOpen && (
                    <div style={{ padding: "0 20px 16px 20px", fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6, borderTop: "1px solid var(--border)" }}>
                      <p style={{ margin: "12px 0 0" }}>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Related Tools Navigation */}
      {normalizedRelated.length > 0 && (
        <div className="tool-seo-section" style={{ marginTop: 48, marginBottom: 24 }}>
          <h2 style={{ fontSize: "1.45rem", fontWeight: 800, margin: "0 0 20px 0", color: "var(--text-primary)" }}>
            Explore Related Tools
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            {normalizedRelated.map((tool, idx) => (
              <Link
                key={idx}
                href={tool.href}
                className="tool-card-interactive"
                style={{
                  padding: 18,
                  borderRadius: 14,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  textDecoration: "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "transform 0.15s ease, box-shadow 0.15s ease",
                }}
              >
                <div>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", margin: "0 0 6px 0" }}>
                    {tool.name}
                  </h4>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.4 }}>
                    {tool.description}
                  </p>
                </div>
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 4, fontSize: "0.8rem", fontWeight: 700, color: "var(--brand)" }}>
                  Open Tool <ArrowRight size={14} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
