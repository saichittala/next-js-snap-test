import type { Metadata } from "next";
import { CheckCircle2, UploadCloud, Sliders, Download } from "lucide-react";
import StudioWorkspace from "./components/StudioWorkspace";
import BentoToolsGrid from "./components/BentoToolsGrid";
import { Accordion } from "@/components/arc/accordion/accordion";

export const metadata: Metadata = {
  title: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
  description:
    "Compress images, convert JPG, PNG, WebP, PDF, remove background automatically, and enhance photos to 4K online. 100% private and free. Try SnapIMG now.",
  alternates: {
    canonical: "https://snapimg.site",
  },
  keywords: [
    "free image compressor",
    "image compression tool",
    "compress images online",
    "reduce image size",
    "convert images online",
    "JPG to PNG converter",
    "PNG to WebP conversion",
    "WebP to JPG tool",
    "AI photo enhancer",
    "remove background online",
    "AI background removal",
    "AI photo restoration",
    "best image converter",
    "fast image compressor",
    "online image optimizer"
  ],
  openGraph: {
    title: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
    description:
      "Compress, convert, remove background, and enhance images to 4K online with SnapIMG.",
    url: "https://snapimg.site",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
  description:
    "Compress and convert images online for free. Reduce image size, convert JPG, PNG, WebP, remove backgrounds, and enhance photos with AI.",
  url: "https://snapimg.site",
};

const whyChooseItems = [
  {
    title: "All-in-One Studio on Home",
    desc: "Switch seamlessly between AI enhancement, background removal, compression, and conversion without page reloads.",
  },
  {
    title: "AI Super-Resolution & Face Restore",
    desc: "Studio-grade photo restoration preserving natural epidermal micro-textures without plastic waxy skin.",
  },
  {
    title: "Hair-Level Background Removal",
    desc: "Powered by precision neural edge segmentation for clean transparent PNG cutouts.",
  },
  {
    title: "100% Private & In-Browser",
    desc: "Conversion and compression run client-side using Web APIs. Your images stay on your device.",
  },
];

const howToSteps = [
  {
    step: "01",
    title: "Select Tool & Upload",
    desc: "Choose any tool from the left rail and drop your JPG, PNG, or WebP files.",
    icon: UploadCloud,
  },
  {
    step: "02",
    title: "Tune Parameters",
    desc: "Adjust quality sliders, enhancement strength, or choose background colors.",
    icon: Sliders,
  },
  {
    step: "03",
    title: "Instant Download",
    desc: "Download single converted images or grab everything in an optimized ZIP archive.",
    icon: Download,
  },
];

const HOME_FAQS = [
  {
    q: "Is SnapIMG truly 100% private and client-side?",
    a: "Yes. Unlike traditional cloud converters, all core image compression, format transcoding, and PDF editing execute entirely in your local browser sandbox via WebAssembly and HTML5 Canvas. Your files never leave your device.",
  },
  {
    q: "Are there any file size limits or hidden subscription paywalls?",
    a: "SnapIMG is completely free with no subscription tiers, no watermarks, and no mandatory account sign-ups. You can process images up to 30MB per batch without restrictions.",
  },
  {
    q: "How does the AI Photo Enhancer upscale photos to 4K?",
    a: "SnapIMG uses neural super-resolution and facial restoration models to synthesize authentic micro-textures, skin details, and sharp boundaries rather than simply stretching pixels.",
  },
  {
    q: "Can I batch convert multiple files at once?",
    a: "Yes. Batch processing is built into all compression and conversion tools. You can drop multiple JPG, PNG, or WebP files and download them individually or as a single consolidated ZIP archive.",
  },
];

export default function Home() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <main>
        {/* Studio Hero Section */}
        <section className="hero-section">
          <div className="hero-title-container">
            <h1 className="hero-title">
              Your complete image optimization & AI enhancement suite.
            </h1>
            <p className="hero-subtitle">
              Switch effortlessly between AI photo restoration, background removal, format conversion, and compression in one unified workspace.
            </p>
          </div>

          {/* Unified Left-Rail Studio Workspace */}
          <StudioWorkspace />
        </section>

        {/* Bento Grid: All Tools Directory */}
        <BentoToolsGrid />

        {/* Why Choose SnapIMG */}
        <section className="section-container">
          <h2 className="section-title">Why Choose SnapIMG?</h2>
          <div className="feature-grid">
            {whyChooseItems.map((item, index) => (
              <div key={index} className="feature-item-card">
                <div className="feature-icon-box">
                  <CheckCircle2 size={24} className="feature-check-icon" strokeWidth={2.25} />
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How to Use SnapIMG */}
        <section className="section-container">
          <h2 className="section-title">How to Use SnapIMG Studio</h2>
          <div className="how-to-grid">
            {howToSteps.map((item) => {
              const StepIcon = item.icon;
              return (
                <div key={item.step} className="how-to-card">
                  <div className="feature-icon-box how-to-icon-box">
                    <StepIcon size={26} strokeWidth={2} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Conversion & Compression Info */}
        <section className="section-container">
          <div className="info-cards-container">
            <div className="info-card">
              <h2>Convert Image Formats Seamlessly</h2>
              <p>
                Convert JPG to PNG, PNG to JPG, JPG to WebP, or PNG to WebP in just a few clicks. SnapIMG supports batch conversion, preserves transparency, and ensures color fidelity across all devices.
              </p>
            </div>
            <div className="info-card">
              <h2>Studio-Grade AI Photo Restoration</h2>
              <p>
                Transform blurry portraits into razor-sharp, natural-looking HD and 4K photographs. Our engine preserves facial identities and natural skin pores, avoiding the artificial waxy look common to other AI filters.
              </p>
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="section-container" style={{ maxWidth: 840, margin: "0 auto 64px" }}>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p style={{ textAlign: "center", marginBottom: 32, color: "var(--text-secondary)", fontSize: "var(--font-size-sm, 14px)" }}>
            Everything you need to know about private, in-browser image optimization and AI tools.
          </p>
          <Accordion
            size="lg"
            defaultOpen={0}
            items={HOME_FAQS.map((faq) => ({
              title: faq.q,
              content: (
                <p style={{ margin: 0, lineHeight: 1.65, color: "var(--text-secondary)" }}>
                  {faq.a}
                </p>
              ),
            }))}
          />
        </section>
      </main>
    </div>
  );
}
