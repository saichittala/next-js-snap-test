import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { HelpCircle, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) | SnapImg",
  description:
    "Find answers to common questions about SnapImg: client-side processing, file security, supported formats, batch processing, and commercial usage.",
  alternates: {
    canonical: "https://snapimg.site/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions (FAQ) | SnapImg",
    description: "Find answers to common questions about SnapImg tools, security, and formats.",
    url: "https://snapimg.site/faq",
    siteName: "SnapIMG",
    type: "website",
  },
};

const FAQ_ITEMS = [
  {
    q: "Is SnapImg truly free, and are there hidden subscriptions?",
    a: "Yes, SnapImg is completely free to use. There are no mandatory account registrations, credit card requests, paywalls, or artificial countdown delays.",
  },
  {
    q: "Are my images or PDF files uploaded to your servers?",
    a: "No. Unlike traditional converters, SnapImg executes all image compression, format conversions, and PDF text editing entirely in your browser memory using HTML5 Canvas, Web Workers, and WebAssembly. Your files never leave your device.",
  },
  {
    q: "What image formats does SnapImg support?",
    a: "SnapImg supports conversion, compression, and optimization across JPG, JPEG, PNG, WebP, GIF, SVG, and multi-page PDF documents.",
  },
  {
    q: "Does SnapImg add watermarks or downscale my exports?",
    a: "No. We never watermark your images or documents. Output quality is fully customizable, and lossless formats (such as PNG and WebP lossless) preserve 100% of pixel fidelity and alpha transparency.",
  },
  {
    q: "How does the in-browser PDF Editor work without uploading files?",
    a: "Our PDF Editor embeds the open-source PDF-Lib and PDF.js engines directly in client-side JavaScript. It extracts text vectors and typography attributes in real time, lets you edit or redact text in-place, and generates clean replacement vector streams locally on your computer or phone.",
  },
  {
    q: "Can I use SnapImg on mobile phones and tablets?",
    a: "Yes. SnapImg is fully responsive and compatible with mobile Safari (iPhone and iPad) and mobile Chrome/Firefox on Android. Our dual-mode AI engine includes native in-browser fallback so background removal and photo enhancement work seamlessly on mobile browsers.",
  },
  {
    q: "What is the maximum file size supported?",
    a: "Because operations run locally in browser memory, you can typically process files up to 50MB to 100MB depending on your device's available RAM. For best performance on smartphones, images under 30MB are recommended.",
  },
  {
    q: "Can I use output files for commercial projects and client work?",
    a: "Yes. All images, vectors, and PDF documents processed using SnapImg remain 100% your intellectual property. You may use them freely for commercial and personal applications without attribution or royalties.",
  },
  {
    q: "How can I batch-process multiple images at once?",
    a: "Simply drag and drop multiple files (or select multiple files from your file manager) into any tool dropzone. SnapImg uses parallel Web Workers to process files concurrently and lets you download them as individual files or combined archives.",
  },
  {
    q: "How do I contact support or report an issue?",
    a: "You can reach our engineering team directly by emailing support@snapimg.site. We respond to all technical inquiries and bug reports within 24 business hours.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <article className="doc-page-container">
        <header className="doc-header">
          <div className="doc-badge-wrap">
            <Badge tone="info" size="sm" pill icon={<HelpCircle size={14} />}>
              Knowledge Base
            </Badge>
          </div>
          <h1>Frequently Asked Questions</h1>
          <p className="tool-header-desc">
            Everything you need to know about SnapImg tools, file security, browser capabilities, and privacy guarantees.
          </p>
        </header>

        <section className="doc-section">
          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 16 }}>
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: "20px 24px",
                  background: "var(--surface)",
                  borderRadius: "var(--radius-18, 18px)",
                  border: "1px solid var(--border)",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 700,
                    margin: "0 0 10px 0",
                    color: "var(--text-primary)",
                  }}
                >
                  {item.q}
                </h3>
                <p
                  style={{
                    fontSize: "0.92rem",
                    color: "var(--text-secondary)",
                    margin: 0,
                    lineHeight: 1.6,
                  }}
                >
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="doc-section" style={{ marginTop: 40, borderTop: "1px solid var(--border)", paddingTop: 24 }}>
          <h2>Still have questions?</h2>
          <p>
            Our technical support team is always available to help you troubleshoot file formatting issues or discuss privacy compliance.
          </p>
          <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
            <Link href="/contact" className="btn-primary" style={{ padding: "10px 18px", borderRadius: 8, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              Contact Support <ArrowRight size={16} />
            </Link>
            <Link href="/how-it-works" style={{ padding: "10px 18px", borderRadius: 8, textDecoration: "none", border: "1px solid var(--border)", color: "var(--text-primary)", display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              How SnapImg Works
            </Link>
          </div>
        </section>
      </article>
    </>
  );
}
