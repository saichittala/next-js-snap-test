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
    <article className="hub-page-container">
      <header className="doc-header centered">
        <div className="doc-badge-wrap">
          <span className="guide-pill-badge">
            <BookOpen size={16} /> Technical Knowledge Base
          </span>
        </div>
        <h1>Optimization & Engineering Guides</h1>
        <p className="tool-header-desc centered">
          In-depth technical resources to help developers, designers, and business teams optimize digital media, improve Core Web Vitals, and protect document privacy.
        </p>
      </header>

      <div className="grid-hub-cards">
        {GUIDES.map((guide) => {
          const Icon = guide.icon;
          return (
            <article key={guide.slug} className="guide-article-card">
              <div className="guide-card-top">
                <div className="guide-icon-box">
                  <Icon size={22} />
                </div>
                <span className="contact-badge">
                  {guide.readTime}
                </span>
              </div>

              <div className="guide-category-tag">
                {guide.badge}
              </div>

              <h2 className="guide-card-heading">
                <Link href={`/guides/${guide.slug}`}>
                  {guide.title}
                </Link>
              </h2>

              <p className="guide-card-snippet">
                {guide.desc}
              </p>

              <Link
                href={`/guides/${guide.slug}`}
                className="hub-card-launch guide-card-cta"
              >
                Read Technical Guide <ArrowRight size={16} />
              </Link>
            </article>
          );
        })}
      </div>
    </article>
  );
}
