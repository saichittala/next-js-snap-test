"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Cpu, Gauge, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { Accordion } from "@/components/arc/accordion/accordion";
import { BLOGS_HUB_FAQS } from "@/lib/blogs";

const KNOWLEDGE_PILLARS = [
  {
    title: "AI Photo Restoration & Cutouts",
    desc: "Learn neural 4K upscaling, natural portrait restoration without plastic skin, and hair-level transparent PNG matting.",
    href: "/enhance",
    cta: "Open AI Photo Enhancer",
  },
  {
    title: "Lossless & Lossy Compression",
    desc: "Master perceptual JPEG/WebP compression, UPNG color quantization, EXIF stripping, and byte-budget optimization.",
    href: "/compressimages",
    cta: "Open Image Compressor",
  },
  {
    title: "Core Web Vitals & Technical SEO",
    desc: "Hit LCP under 2.5s and zero CLS with responsive srcset sizing, fetchpriority hints, and lightweight WebP heroes.",
    href: "/convertwebp",
    cta: "Convert Images to WebP",
  },
  {
    title: "Format & Vector Engineering",
    desc: "Compare JPG, PNG, WebP, AVIF, HEIC, and SVG codecs, plus sub-pixel Bézier vector tracing and 8× rasterization.",
    href: "/image-tools/image-to-svg",
    cta: "Try Image to SVG",
  },
  {
    title: "Zero-Knowledge PDF Workflows",
    desc: "Edit PDF text in-place with font matching, redact contracts, merge packs, split pages, and export 300 DPI previews.",
    href: "/pdf-editor",
    cta: "Launch PDF Editor",
  },
  {
    title: "Developer Data & Encoding",
    desc: "Generate PNG/SVG QR codes, validate RFC 8259 JSON payloads, and encode Base64 Data URIs directly in memory.",
    href: "/developer-tools/json-formatter",
    cta: "Open JSON Formatter",
  },
];

const SEO_BENCHMARK_MATRIX = [
  {
    metric: "Hero & LCP Banner Images",
    target: "< 150 KB • LCP < 2.5s",
    codec: "WebP (Q80) or Optimized JPG",
    impact: "Cuts above-the-fold render delay on 4G mobile connections.",
  },
  {
    metric: "Product Cards & Thumbnails",
    target: "30–65 KB • Exact Display Width",
    codec: "WebP / Progressive JPEG",
    impact: "Prevents oversized multi-megabyte downloads in grid pages.",
  },
  {
    metric: "Logos, Icons & UI Marks",
    target: "< 10 KB • Infinite DPI",
    codec: "Minified SVG 1.1",
    impact: "Zero pixelation on Retina/4K screens with tiny DOM footprint.",
  },
  {
    metric: "Layout Shift Stability (CLS)",
    target: "0.00 Shift Score",
    codec: "Explicit width + height / aspect-ratio",
    impact: "Reserves layout geometry immediately before image decoding finishes.",
  },
  {
    metric: "Transparent Product Cutouts",
    target: "Clean 8-bit Alpha Matte",
    codec: "Lossless PNG or WebP Alpha",
    impact: "Eliminates white halos around hair, fur, and glassware edges.",
  },
  {
    metric: "Confidential Business PDFs",
    target: "0 KB Server Transfer",
    codec: "Client-Side PDF-Lib & PDF.js",
    impact: "Protects NDA, legal, and tax files in volatile local browser memory.",
  },
];

export default function BlogsSeoContent() {
  return (
    <section className="blogs-seo-divider" aria-labelledby="blogs-seo-heading">
      {/* 1. Editorial Topic Clusters & Tool Internal Linking */}
      <article className="home-seo-block">
        <div className="home-seo-block-title-row">
          <span className="home-seo-icon-chip" aria-hidden="true">
            <Layers size={18} />
          </span>
          <h2 id="blogs-seo-heading">Complete Media Optimization &amp; Web Performance Knowledge Hub</h2>
        </div>
        <p>
          Whether you are an e-commerce founder speeding up Shopify product galleries, a frontend engineer chasing a 100 Google Lighthouse Performance score, a designer converting raster brand marks into crisp SVG paths, or a legal team editing sensitive PDF agreements without cloud uploads, SnapIMG&apos;s engineering blog pairs actionable benchmarks with free, in-browser execution tools.
        </p>

        <div className="blogs-pillars-grid">
          {KNOWLEDGE_PILLARS.map((pillar) => (
            <div key={pillar.title} className="blogs-pillar-card">
              <h3>{pillar.title}</h3>
              <p>{pillar.desc}</p>
              <Link href={pillar.href} className="home-seo-link">
                {pillar.cta} →
              </Link>
            </div>
          ))}
        </div>
      </article>

      {/* 2. Google Core Web Vitals & Search Ranking Benchmarks */}
      <article className="home-seo-block">
        <div className="home-seo-block-title-row">
          <span className="home-seo-icon-chip" aria-hidden="true">
            <Gauge size={18} />
          </span>
          <h3>Google Core Web Vitals &amp; Image SEO Benchmarks for Top Rankings</h3>
        </div>
        <p>
          Search engines measure real-user page experience through <strong>Largest Contentful Paint (LCP)</strong>, <strong>Interaction to Next Paint (INP)</strong>, and <strong>Cumulative Layout Shift (CLS)</strong>. Because unoptimized images make up over half of typical page transfer weight, choosing the right compression ratio, responsive dimensions, and next-generation format (WebP or AVIF) is one of the highest-leverage SEO wins available. Every guide in this library translates codec theory into repeatable steps using{" "}
          <Link href="/compressimages" className="home-seo-link">Image Compressor</Link>,{" "}
          <Link href="/image-tools/image-resizer" className="home-seo-link">Image Resizer</Link>, and{" "}
          <Link href="/convertwebp" className="home-seo-link">Convert to WebP</Link>.
        </p>

        <div className="tool-table-container home-seo-table-wrap">
          <table className="home-seo-table">
            <thead>
              <tr>
                <th>Optimization Target</th>
                <th>Production Benchmark</th>
                <th>Recommended Format</th>
                <th>SEO &amp; UX Impact</th>
              </tr>
            </thead>
            <tbody>
              {SEO_BENCHMARK_MATRIX.map((row) => (
                <tr key={row.metric}>
                  <td>{row.metric}</td>
                  <td>{row.target}</td>
                  <td>{row.codec}</td>
                  <td>{row.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {/* 3. AI Enhancement & Client-Side Privacy Architecture (E-E-A-T) */}
      <article className="home-seo-block">
        <div className="home-seo-block-title-row">
          <span className="home-seo-icon-chip" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <h3>Editorial Standards, Real-Browser Testing &amp; Zero-Storage Privacy</h3>
        </div>
        <div className="home-seo-usecases-grid">
          <div className="home-seo-usecase-card">
            <h4>Tested Inside Real Browser Sandboxes</h4>
            <p>
              Every benchmark, DPI multiplier, and compression curve documented on SnapIMG is verified directly against HTML5 Canvas, UPNG quantization, PDF-Lib stream serialization, and PDF.js vector extraction across desktop and mobile viewports—not abstract theory.
            </p>
          </div>
          <div className="home-seo-usecase-card">
            <h4>Zero-Upload Privacy by Design</h4>
            <p>
              Unlike cloud utilities that queue your confidential PDFs or family photos on third-party servers, SnapIMG processes compression, conversions, resizing, SVG tracing, and{" "}
              <Link href="/pdf-editor" className="home-seo-link">PDF editing</Link>{" "}
              locally inside volatile device memory with zero server retention.
            </p>
          </div>
        </div>
      </article>

      {/* 4. High-Intent SEO FAQ Accordion */}
      <article className="home-seo-block">
        <div className="home-seo-block-title-row">
          <span className="home-seo-icon-chip" aria-hidden="true">
            <Cpu size={18} />
          </span>
          <h3>Frequently Asked Questions About Image, AI &amp; PDF Optimization</h3>
        </div>
        <Accordion
          size="md"
          defaultOpen={0}
          items={BLOGS_HUB_FAQS.map((faq) => ({
            title: faq.q,
            content: <p className="faq-answer-text">{faq.a}</p>,
          }))}
        />
      </article>

      {/* 5. Bottom CTA */}
      <footer className="home-seo-cta-bar">
        <div className="home-seo-cta-copy">
          <div className="home-seo-cta-badge">
            <ShieldCheck size={16} />
            <span>100% Free • Client-Side Private • Zero Watermarks</span>
          </div>
          <p>
            Ready to apply these techniques? Launch any SnapIMG image optimizer, AI photo enhancer, or PDF editor directly in your browser.
          </p>
        </div>
        <div className="home-seo-cta-links">
          <Link href="/all-tools" className="home-seo-cta-btn home-seo-cta-btn--primary">
            <span>Explore All Tools</span>
            <ArrowRight size={15} />
          </Link>
          <Link href="/" className="home-seo-cta-btn home-seo-cta-btn--secondary">
            <BookOpen size={15} />
            <span>Open Studio Home</span>
          </Link>
        </div>
      </footer>
    </section>
  );
}
