import type { Metadata } from "next";
import HomeClient from "./components/HomeClient";

export const metadata: Metadata = {
  title: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
  description:
    "Compress images, convert JPG, PNG, WebP, SVG, and PDF, remove backgrounds automatically, edit PDFs, and enhance photos to 4K online. Free, fast, and privacy-first on SnapIMG.",
  alternates: {
    canonical: "https://snapimg.site",
    languages: {
      "x-default": "https://snapimg.site",
      en: "https://snapimg.site",
      es: "https://snapimg.site?lang=es",
      fr: "https://snapimg.site?lang=fr",
      de: "https://snapimg.site?lang=de",
      pt: "https://snapimg.site?lang=pt",
      hi: "https://snapimg.site?lang=hi",
      zh: "https://snapimg.site?lang=zh",
      ja: "https://snapimg.site?lang=ja",
      ko: "https://snapimg.site?lang=ko",
      ar: "https://snapimg.site?lang=ar",
      it: "https://snapimg.site?lang=it",
      ru: "https://snapimg.site?lang=ru",
    },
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
      inLanguage: ["en", "es", "fr", "de", "pt", "hi", "zh", "ja", "ko", "ar", "it", "ru"],
      description:
        "Free online image compression, format conversion, AI 4K photo enhancement, background removal, SVG vectorization, and browser-based PDF tools.",
    },
    {
      "@type": "WebPage",
      "@id": "https://snapimg.site/#webpage",
      url: "https://snapimg.site",
      name: "Free Online Image Compressor, Converter & AI Photo Enhancer | SnapIMG",
      isPartOf: { "@id": "https://snapimg.site/#website" },
      inLanguage: ["en", "es", "fr", "de", "pt", "hi", "zh", "ja", "ko", "ar", "it", "ru"],
      description:
        "Compress and convert images online for free. Reduce image size, convert JPG, PNG, WebP, SVG, and PDF, remove backgrounds, and enhance photos with AI.",
    },
    {
      "@type": "SoftwareApplication",
      name: "SnapIMG Studio",
      url: "https://snapimg.site",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "All",
      areaServed: "Worldwide",
      availableLanguage: [
        "English",
        "Spanish",
        "French",
        "German",
        "Portuguese",
        "Hindi",
        "Chinese",
        "Japanese",
        "Korean",
        "Arabic",
        "Italian",
        "Russian",
      ],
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

export default function Home() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <HomeClient faqs={HOME_FAQS} />
    </div>
  );
}
