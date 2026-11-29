import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, FileText, Zap, Shield, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "SnapImg Resource & Education Center — Image & PDF Optimization Guides",
  description:
    "Expert technical guides on modern image formats (WebP, AVIF, PNG, JPG), Core Web Vitals optimization, PDF document workflows, and client-side digital privacy.",
  alternates: {
    canonical: "https://snapimg.site/guides",
  },
};

const GUIDES = [
  {
    title: "The Comprehensive Web Image Format Guide: JPG vs PNG vs WebP vs AVIF",
    slug: "image-format-guide",
    icon: FileText,
    badge: "Format Deep Dive",
    desc: "A definitive technical breakdown of compression algorithms, transparency channels, color gamuts, and browser support matrix across modern image formats.",
    readTime: "8 min read",
  },
  {
    title: "Mastering Web Image Optimization for Core Web Vitals & SEO",
    slug: "image-optimization-guide",
    icon: Zap,
    badge: "Performance & SEO",
    desc: "Practical engineering guide to optimizing Largest Contentful Paint (LCP), eliminating Cumulative Layout Shift (CLS), responsive srcset techniques, and lossy vs lossless tuning.",
    readTime: "10 min read",
  },
  {
    title: "Modern PDF Management Guide: Merging, Splitting & Zero-Knowledge Security",
    slug: "pdf-optimization-guide",
    icon: Shield,
    badge: "PDF Engineering",
    desc: "How client-side WebAssembly preserves vector typography, eliminates data exposure risks during document manipulation, and optimizes file sizes for business distribution.",
    readTime: "7 min read",
  },
];

export default function GuidesPage() {
  return (
    <div style={{ maxWidth: "1140px", margin: "0 auto", padding: "3rem 1.5rem" }}>
      <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "#eff6ff", color: "#2563eb", padding: "0.4rem 1rem", borderRadius: "999px", fontSize: "0.85rem", fontWeight: 700, marginBottom: "1rem" }}>
          <BookOpen size={16} /> Technical Knowledge Base
        </div>
        <h1 style={{ fontSize: "2.75rem", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em", margin: "0 0 1rem" }}>
          Optimization & Engineering Guides
        </h1>
        <p style={{ fontSize: "1.15rem", color: "#475569", maxWidth: "700px", margin: "0 auto" }}>
          In-depth technical resources to help developers, designers, and business teams optimize digital media, improve Core Web Vitals, and protect document privacy.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
        {GUIDES.map((guide) => {
          const Icon = guide.icon;
          return (
            <article
              key={guide.slug}
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "16px",
                padding: "2rem",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#f0fdf4", color: "#16a34a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={22} />
                </div>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", background: "#f1f5f9", padding: "0.25rem 0.65rem", borderRadius: "4px" }}>
                  {guide.readTime}
                </span>
              </div>

              <div style={{ marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#2563eb" }}>{guide.badge}</span>
              </div>

              <h2 style={{ fontSize: "1.3rem", fontWeight: 700, color: "#1e293b", margin: "0 0 0.85rem", lineHeight: 1.35 }}>
                <Link href={`/guides/${guide.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                  {guide.title}
                </Link>
              </h2>

              <p style={{ fontSize: "0.95rem", color: "#64748b", lineHeight: 1.6, flexGrow: 1, margin: "0 0 1.5rem" }}>
                {guide.desc}
              </p>

              <Link
                href={`/guides/${guide.slug}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "#2563eb",
                  textDecoration: "none",
                }}
              >
                Read Technical Guide <ArrowRight size={16} />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
