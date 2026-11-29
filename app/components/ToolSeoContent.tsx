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
    <section className="tool-seo-container">
      {/* 1. Key Benefits & Features Grid */}
      <div className="tool-seo-section">
        <div className="tool-seo-header">
          <span className="tool-seo-badge">
            Why Choose SnapImg
          </span>
          <h2 className="tool-seo-title">
            Key Benefits of our {toolName}
          </h2>
          <p className="tool-seo-subtitle">
            {description}
          </p>
        </div>

        <div className="tool-seo-grid">
          {normalizedFeatures.map((feat, i) => (
            <div key={i} className="tool-feature-card">
              <div className="tool-feature-icon-bar">
                {feat.icon || <Sparkles size={20} />}
                <h3>{feat.title}</h3>
              </div>
              <p className="tool-feature-desc">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Step-by-Step Instructions */}
      <div className="tool-steps-box">
        <h2>How to Use the {toolName} in 3 Simple Steps</h2>
        <div className="tool-steps-grid">
          {howToSteps.map((s, idx) => (
            <div key={idx} className="tool-step-card">
              <div className="tool-step-badge">
                {s.step}
              </div>
              <p className="tool-step-instruction">
                {s.instruction}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Technical Specifications Table */}
      <div className="tool-seo-section">
        <h2>
          Technical Specifications
        </h2>
        <div className="tool-table-container">
          <table className="tool-specs-table">
            <tbody>
              <tr>
                <td>Tool Category</td>
                <td>{category}</td>
              </tr>
              <tr>
                <td>Supported Inputs</td>
                <td>{inputFormats.join(", ")}</td>
              </tr>
              <tr>
                <td>Supported Outputs</td>
                <td>{outputFormats.join(", ")}</td>
              </tr>
              <tr>
                <td>Maximum File Size</td>
                <td>{maxFileSize}</td>
              </tr>
              <tr>
                <td>Privacy & Security</td>
                <td className="text-success">
                  <ShieldCheck size={16} className="notice-icon" />
                  {processingMode}
                </td>
              </tr>
              {specifications && specifications.map((spec, sIdx) => (
                <tr key={sIdx}>
                  <td>{spec.label}</td>
                  <td>{spec.value}</td>
                </tr>
              ))}
              <tr>
                <td>Browser Compatibility</td>
                <td>Chrome, Safari, Edge, Firefox, iOS, Android</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Practical Use Cases & Troubleshooting */}
      <div className="grid-2-col">
        <div className="contact-card">
          <h3 className="hub-card-title">
            Practical Use Cases
          </h3>
          <ul className="doc-bullet-list">
            {normalizedUseCases.map((u, i) => (
              <li key={i}>
                <strong>{u.title}:</strong> {u.description}
              </li>
            ))}
          </ul>
        </div>

        {combinedTroubleshooting.length > 0 && (
          <div className="contact-card">
            <h3 className="hub-card-title flex-align-center">
              <Wrench size={18} className="text-brand" /> Troubleshooting & Pro Tips
            </h3>
            <ul className="doc-bullet-list">
              {combinedTroubleshooting.map((tip, i) => (
                <li key={i}>
                  <strong>{tip.title}:</strong> {tip.solution}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 5. FAQs Accordion */}
      {allFaqs.length > 0 && (
        <div className="tool-faq-box">
          <h2>Frequently Asked Questions</h2>
          <div className="flex-col-gap">
            {allFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="tool-faq-item">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="tool-faq-btn"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp size={18} color="var(--brand)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                  </button>
                  {isOpen && (
                    <div className="tool-faq-content">
                      <p>{faq.a}</p>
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
        <div className="tool-related-box">
          <h2>Explore Related Tools</h2>
          <div className="tool-related-grid">
            {normalizedRelated.map((tool, idx) => (
              <Link
                key={idx}
                href={tool.href}
                className="tool-related-card"
              >
                <div>
                  <h4>{tool.name}</h4>
                  <p>{tool.description}</p>
                </div>
                <div className="hub-card-launch">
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
