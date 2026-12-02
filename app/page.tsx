import type { Metadata } from "next";
import { UploadCloud, Sliders, Download, Layers, Sparkles, Eraser, ShieldCheck } from "lucide-react";
import StudioWorkspace from "./components/StudioWorkspace";
import BentoToolsGrid from "./components/BentoToolsGrid";
import FaqAccordion from "./components/FaqAccordion";
import HomeSeoGuide from "./components/HomeSeoGuide";

export const metadata: Metadata = {
  title: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
  description:
    "Compress images, convert JPG, PNG, WebP, SVG, and PDF, remove backgrounds automatically, edit PDFs, and enhance photos to 4K online. Free, fast, and privacy-first on SnapIMG.",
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
    "image to svg converter",
    "online pdf editor",
    "image resizer online",
    "best image converter",
    "fast image compressor",
    "online image optimizer"
  ],
  openGraph: {
    title: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
    description:
      "Compress, convert, remove background, edit PDFs, and enhance images to 4K online with SnapIMG.",
    url: "https://snapimg.site",
    siteName: "SnapIMG",
    type: "website",
  },
};

const HOME_FAQS = [
  {
    q: "Is SnapIMG truly 100% private and client-side?",
    a: "Yes. Unlike traditional cloud converters, all core image compression, format conversion, resizing, vectorization, developer tools, and PDF editing execute entirely in your local browser sandbox via WebAssembly, HTML5 Canvas, and Web Workers. Your files stay on your device, and our AI tools also feature an in-browser fallback engine.",
  },
  {
    q: "Are there any file size limits or hidden subscription paywalls?",
    a: "SnapIMG is completely free with no subscription tiers, no watermarks, and no mandatory account sign-ups. You can process images up to 30MB per batch (and up to 50MB–100MB depending on device RAM) without artificial countdowns or paywalls.",
  },
  {
    q: "How does the AI Photo Enhancer upscale photos to 4K?",
    a: "SnapIMG uses neural super-resolution and facial restoration pipelines with adjustable strength and fidelity controls to reconstruct authentic micro-textures, skin details, and sharp boundaries rather than simply stretching pixels.",
  },
  {
    q: "Can I batch convert multiple files at once?",
    a: "Yes. Batch processing is built into all compression and conversion tools. You can drop multiple JPG, PNG, or WebP files and download them individually or as a single consolidated ZIP archive.",
  },
  {
    q: "Which image format is best for website speed and Google SEO?",
    a: "For photos, banners, and most web graphics, WebP delivers the best balance—typically 25% to 35% smaller than JPG while supporting full alpha transparency, which helps improve Google Core Web Vitals like Largest Contentful Paint (LCP). Use SVG for logos and icons, and lossless PNG when pixel-exact graphics are required.",
  },
  {
    q: "What PDF tools are included in SnapIMG?",
    a: "SnapIMG includes a full in-browser PDF Editor with automatic font matching, signing, and redaction, plus Merge PDF, Split PDF, Images to PDF (A4), 300 DPI PDF to JPG, lossless PDF to PNG, and structured PDF to JSON extraction—all powered locally by PDF-Lib and PDF.js.",
  },
  {
    q: "Can I vectorize logos to SVG or use SnapIMG on mobile devices?",
    a: "Yes. Our Image to SVG tool traces PNG, JPG, and WebP graphics into smooth W3C SVG vector paths, while SVG to PNG rasterizes vectors up to 8× scale. Every SnapIMG tool works on desktop as well as mobile Safari (iOS) and Chrome (Android) with no app installation required.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://snapimg.site/#website",
      name: "SnapIMG",
      url: "https://snapimg.site",
      description:
        "Free online image compression, format conversion, AI 4K photo enhancement, background removal, SVG vectorization, and browser-based PDF tools.",
    },
    {
      "@type": "WebPage",
      "@id": "https://snapimg.site/#webpage",
      url: "https://snapimg.site",
      name: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
      isPartOf: { "@id": "https://snapimg.site/#website" },
      description:
        "Compress and convert images online for free. Reduce image size, convert JPG, PNG, WebP, SVG, and PDF, remove backgrounds, and enhance photos with AI.",
    },
    {
      "@type": "SoftwareApplication",
      name: "SnapIMG Studio",
      url: "https://snapimg.site",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "All",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Lossy and lossless image compression (JPG, PNG, WebP)",
        "Batch image format conversion (JPG, PNG, WebP, SVG, PDF)",
        "AI 4K Photo Enhancer and facial restoration",
        "AI Hair-Level Background Remover with transparent PNG export",
        "Image to SVG Vectorizer and 8x SVG to PNG Rasterizer",
        "In-browser PDF Editor, Merge PDF, Split PDF, PDF to JPG/PNG/JSON",
        "JSON Formatter and Base64 Encoder/Decoder",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: HOME_FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

const whyChooseItems = [
  {
    title: "All-in-One Studio on Home",
    desc: "Switch seamlessly between AI enhancement, background removal, compression, and conversion without page reloads.",
    icon: Layers,
  },
  {
    title: "AI Super-Resolution & Face Restore",
    desc: "Studio-grade photo restoration preserving natural epidermal micro-textures without plastic waxy skin.",
    icon: Sparkles,
  },
  {
    title: "Hair-Level Background Removal",
    desc: "Powered by precision neural edge segmentation for clean transparent PNG cutouts.",
    icon: Eraser,
  },
  {
    title: "100% Private & In-Browser",
    desc: "Conversion and compression run client-side using Web APIs. Your images stay on your device.",
    icon: ShieldCheck,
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
            {whyChooseItems.map((item, index) => {
              const FeatureIcon = item.icon;
              return (
                <div key={index} className="feature-item-card">
                  <div className="feature-icon-box">
                    <FeatureIcon size={19} strokeWidth={1.9} />
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </div>
              );
            })}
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
                    <StepIcon size={20} strokeWidth={1.9} />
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
        <section className="section-container faq-section-narrow">
          <h2 className="section-title">Frequently Asked Questions</h2>
          <FaqAccordion items={HOME_FAQS} defaultOpen={0} />
        </section>

        {/* End-to-End SEO Guide Before Footer */}
        <HomeSeoGuide />
      </main>
    </div>
  );
}
