import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/arc/button/button";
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
    <article className="doc-page-container">
      <Link href="/guides" className="guide-back-link">
        <Button variant="secondary" size="md" type="button">
          <ArrowLeft size={16} /> Back to Guides
        </Button>
      </Link>

      <header className="doc-header">
        <div className="guide-pill-badge">
          Performance & SEO • 10 min read
        </div>
        <h1>Mastering Web Image Optimization for Core Web Vitals & SEO</h1>
        <p className="tool-header-desc">
          How to systematically eliminate slow page loads, hit sub-2.5s Largest Contentful Paint scores, and prevent Cumulative Layout Shift using modern front-end techniques.
        </p>
      </header>

      <section className="doc-section">
        <h2>The Direct Link Between Images, Core Web Vitals, and Google Rankings</h2>
        <p>
          According to HTTP Archive data, images account for over <strong>50% of the total network transfer weight</strong> of an average web page. Consequently, images are the single greatest contributor to failing Google Core Web Vitals assessments.
        </p>
        <p>
          Google uses Core Web Vitals as official organic search ranking signals. A website with unoptimized multi-megabyte hero banners suffers from:
        </p>
        <ul className="doc-bullet-list">
          <li><strong>High Largest Contentful Paint (LCP):</strong> The time it takes for the largest visual block above the fold to render. Google requires LCP under <strong>2.5 seconds</strong>.</li>
          <li><strong>Cumulative Layout Shift (CLS):</strong> Visual layout jumpiness caused when images load without explicit width and height dimensions reserved in CSS.</li>
          <li><strong>High Mobile Bounce Rates:</strong> 53% of mobile visits are abandoned if pages take longer than 3 seconds to load.</li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>5-Step Blueprint for High-Performance Web Images</h2>

        <div className="flex-col-gap">
          <div className="guide-step-card">
            <h3>
              <CheckCircle2 size={18} className="notice-icon" /> 1. Resize Images to Display Dimensions
            </h3>
            <p>
              Never serve a 4000x3000 camera photo inside a 400x300 avatar card. Use our <Link href="/image-tools/image-resizer" className="text-link">Image Resizer</Link> to scale images down to the actual display constraints before publishing.
            </p>
          </div>

          <div className="guide-step-card">
            <h3>
              <CheckCircle2 size={18} className="notice-icon" /> 2. Adopt Modern WebP & AVIF Formats
            </h3>
            <p>
              Convert heavy PNG and legacy JPG assets to WebP. A 1.2MB PNG icon with transparency usually converts into an identical-looking 80KB WebP file, cutting bandwidth by over 90%.
            </p>
          </div>

          <div className="guide-step-card">
            <h3>
              <CheckCircle2 size={18} className="notice-icon" /> 3. Always Specify Aspect Ratio or Width & Height
            </h3>
            <p>
              Include <code>width=&quot;...&quot;</code> and <code>height=&quot;...&quot;</code> attributes on all <code>&lt;img&gt;</code> tags. This instructs the browser layout engine to allocate the exact layout box immediately, preventing CLS shifts.
            </p>
          </div>

          <div className="guide-step-card">
            <h3>
              <CheckCircle2 size={18} className="notice-icon" /> 4. Prioritize LCP Above the Fold with fetchpriority=&quot;high&quot;
            </h3>
            <p>
              For your primary hero image, add <code>fetchpriority=&quot;high&quot;</code> and do <em>not</em> add <code>loading=&quot;lazy&quot;</code>. For below-the-fold images, always apply native <code>loading=&quot;lazy&quot;</code>.
            </p>
          </div>

          <div className="guide-step-card">
            <h3>
              <CheckCircle2 size={18} className="notice-icon" /> 5. Strip Extraneous Metadata (EXIF)
            </h3>
            <p>
              Digital cameras embed GPS coordinates, camera models, and thumbnail previews that inflate file size by 20KB–80KB. SnapImg&apos;s <Link href="/compressimages" className="text-link">Image Compressor</Link> cleans metadata automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Internal Navigation CTA */}
      <div className="contact-card">
        <h3 className="hub-card-title">Optimize Your Site Media Today</h3>
        <p className="contact-desc">
          Fast, browser-based compression and format conversion tools to supercharge your site&apos;s Core Web Vitals:
        </p>
        <div className="wrap-actions-row">
          <Link href="/compressimages">
            <Button variant="primary" size="md">
              Compress Images Online
            </Button>
          </Link>
          <Link href="/convertwebp">
            <Button variant="secondary" size="md">
              Convert to WebP
            </Button>
          </Link>
          <Link href="/image-tools/image-resizer">
            <Button variant="secondary" size="md">
              Resize Image Dimensions
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
