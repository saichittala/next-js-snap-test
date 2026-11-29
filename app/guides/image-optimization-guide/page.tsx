import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Web Image Optimization for Core Web Vitals & Google SEO | SnapImg Guide",
  description:
    "Master web image optimization to achieve green Core Web Vitals. Step-by-step techniques for Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS), responsive srcset, and next-gen formats.",
  alternates: {
    canonical: "https://snapimg.site/guides/image-optimization-guide",
  },
  keywords: [
    "image optimization guide",
    "core web vitals images",
    "lcp optimization",
    "prevent cls images",
    "responsive images srcset",
    "seo image compression",
    "fast loading images"
  ],
};

export default function ImageOptimizationGuidePage() {
  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "3rem 1.5rem", lineHeight: 1.7, color: "#334155" }}>
      <Link
        href="/guides"
        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#64748b", textDecoration: "none", fontSize: "0.9rem", fontWeight: 600, marginBottom: "1.5rem" }}
      >
        <ArrowLeft size={16} /> Back to Guides
      </Link>

      <header style={{ marginBottom: "2.5rem" }}>
        <div style={{ display: "inline-block", background: "#fef3c7", color: "#b45309", padding: "0.3rem 0.8rem", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Performance & SEO • 10 min read
        </div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em", margin: "0 0 1rem", lineHeight: 1.25 }}>
          Mastering Web Image Optimization for Core Web Vitals & SEO
        </h1>
        <p style={{ fontSize: "1.15rem", color: "#64748b" }}>
          How to systematically eliminate slow page loads, hit sub-2.5s Largest Contentful Paint scores, and prevent Cumulative Layout Shift using modern front-end techniques.
        </p>
      </header>

      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          The Direct Link Between Images, Core Web Vitals, and Google Rankings
        </h2>
        <p>
          According to HTTP Archive data, images account for over <strong>50% of the total network transfer weight</strong> of an average web page. Consequently, images are the single greatest contributor to failing Google Core Web Vitals assessments.
        </p>
        <p>
          Google uses Core Web Vitals as official organic search ranking signals. A website with unoptimized multi-megabyte hero banners suffers from:
        </p>
        <ul style={{ paddingLeft: "1.5rem" }}>
          <li style={{ marginBottom: "0.5rem" }}><strong>High Largest Contentful Paint (LCP):</strong> The time it takes for the largest visual block above the fold to render. Google requires LCP under <strong>2.5 seconds</strong>.</li>
          <li style={{ marginBottom: "0.5rem" }}><strong>Cumulative Layout Shift (CLS):</strong> Visual layout jumpiness caused when images load without explicit width and height dimensions reserved in CSS.</li>
          <li style={{ marginBottom: "0.5rem" }}><strong>High Mobile Bounce Rates:</strong> 53% of mobile visits are abandoned if pages take longer than 3 seconds to load.</li>
        </ul>
      </section>

      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          5-Step Blueprint for High-Performance Web Images
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", marginTop: "1.5rem" }}>
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <CheckCircle2 size={18} color="#2563eb" /> 1. Resize Images to Display Dimensions
            </h3>
            <p style={{ margin: 0, fontSize: "0.95rem" }}>
              Never serve a 4000x3000 camera photo inside a 400x300 avatar card. Use our <Link href="/image-tools/image-resizer" style={{ color: "#2563eb", fontWeight: 600 }}>Image Resizer</Link> to scale images down to the actual display constraints before publishing.
            </p>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <CheckCircle2 size={18} color="#2563eb" /> 2. Adopt Modern WebP & AVIF Formats
            </h3>
            <p style={{ margin: 0, fontSize: "0.95rem" }}>
              Convert heavy PNG and legacy JPG assets to WebP. A 1.2MB PNG icon with transparency usually converts into an identical-looking 80KB WebP file, cutting bandwidth by over 90%.
            </p>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <CheckCircle2 size={18} color="#2563eb" /> 3. Always Specify Aspect Ratio or Width & Height
            </h3>
            <p style={{ margin: 0, fontSize: "0.95rem" }}>
              Include <code>width=&quot;...&quot;</code> and <code>height=&quot;...&quot;</code> attributes on all <code>&lt;img&gt;</code> tags. This instructs the browser layout engine to allocate the exact layout box immediately, preventing CLS shifts.
            </p>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <CheckCircle2 size={18} color="#2563eb" /> 4. Prioritize LCP Above the Fold with fetchpriority=&quot;high&quot;
            </h3>
            <p style={{ margin: 0, fontSize: "0.95rem" }}>
              For your primary hero image, add <code>fetchpriority=&quot;high&quot;</code> and do <em>not</em> add <code>loading=&quot;lazy&quot;</code>. For below-the-fold images, always apply native <code>loading=&quot;lazy&quot;</code>.
            </p>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "1.25rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.15rem", fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <CheckCircle2 size={18} color="#2563eb" /> 5. Strip Extraneous Metadata (EXIF)
            </h3>
            <p style={{ margin: 0, fontSize: "0.95rem" }}>
              Digital cameras embed GPS coordinates, camera models, and thumbnail previews that inflate file size by 20KB–80KB. SnapImg&apos;s <Link href="/compressimages" style={{ color: "#2563eb", fontWeight: 600 }}>Image Compressor</Link> cleans metadata automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Internal Navigation CTA */}
      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.5rem", marginTop: "2rem" }}>
        <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>
          Optimize Your Site Media Today
        </h3>
        <p style={{ margin: "0 0 1rem", fontSize: "0.9rem", color: "#64748b" }}>
          Fast, browser-based compression and format conversion tools to supercharge your site&apos;s Core Web Vitals:
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/compressimages" className="btn-primary" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Compress Images Online
          </Link>
          <Link href="/convertwebp" className="btn-outline-sm" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Convert to WebP
          </Link>
          <Link href="/image-tools/image-resizer" className="btn-outline-sm" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Resize Image Dimensions
          </Link>
        </div>
      </div>
    </div>
  );
}
