import type { Metadata } from "next";
import ConvertPngClient from "@/app/convertpng/ConvertPngClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free AVIF to PNG Converter Online — Lossless & Transparent | SnapImg",
  description:
    "Convert AVIF images to lossless PNG online for free. Keep alpha transparency and convert .avif downloads directly in your browser with zero uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/avif-to-png",
  },
  keywords: [
    "avif to png",
    "convert avif to png",
    "avif to png converter",
    "transparent avif to png",
    "free avif to png",
    "online avif to png",
  ],
  openGraph: {
    title: "Free AVIF to PNG Converter Online — Lossless & Transparent | SnapImg",
    description: "Convert AVIF images to lossless PNG with transparency support.",
    url: "https://snapimg.site/image-tools/avif-to-png",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg AVIF to PNG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser AVIF to lossless PNG converter preserving transparency.",
};

const FAQ_ITEMS = [
  {
    q: "Does AVIF to PNG preserve transparent backgrounds?",
    a: "Yes. If your AVIF file includes an alpha channel, SnapImg preserves it cleanly inside the exported lossless PNG.",
  },
  {
    q: "Is this AVIF to PNG converter private?",
    a: "Yes. Everything runs inside your local browser with zero server uploads.",
  },
  {
    q: "Can I batch convert multiple AVIF files?",
    a: "Yes. Drop multiple .avif files and download them individually or together as a ZIP archive.",
  },
];

export default function AvifToPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert AVIF to PNG Online</h1>
        <p className="tool-hero-desc">
          Convert .avif images into lossless 24-bit PNG files with alpha transparency preserved. 100% private in your browser.
        </p>
      </div>

      <ConvertPngClient />

      <ToolSeoContent
        toolName="AVIF to PNG Converter"
        category="Image Tools"
        description="Lossless in-browser AVIF to PNG converter preserving transparency and sharp edges with zero server uploads."
        inputFormats={["AVIF", "WebP", "JPG", "GIF", "BMP"]}
        outputFormats={["PNG (Lossless 24-bit)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more .avif images into the upload box above.",
          },
          {
            step: "Step 2",
            instruction: "SnapImg converts each file locally to lossless PNG.",
          },
          {
            step: "Step 3",
            instruction: "Download your PNGs individually or as a single ZIP archive.",
          },
        ]}
        features={[
          {
            title: "Alpha Transparency Support",
            description: "Preserves transparent pixels when converting AVIF graphics and icons.",
          },
          {
            title: "Lossless Editing Container",
            description: "Open your converted PNGs in Figma, Photoshop, or Canva without artifacts.",
          },
          {
            title: "100% Client-Side",
            description: "Zero files leave your computer.",
          },
        ]}
        useCases={[
          {
            title: "Design & Illustration",
            description: "Convert AVIF web graphics into editable lossless PNGs.",
          },
          {
            title: "Transparent Logos",
            description: "Retain alpha channels when migrating from AVIF to PNG.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "AVIF to JPG Converter",
            description: "Convert AVIF photos into compact JPEG files.",
            href: "/image-tools/avif-to-jpg",
          },
          {
            name: "HEIC to PNG Converter",
            description: "Convert iPhone HEIC photos to lossless PNG.",
            href: "/image-tools/heic-to-png",
          },
          {
            name: "WebP to PNG Converter",
            description: "Convert Google WebP downloads to lossless PNG.",
            href: "/image-tools/webp-to-png",
          },
        ]}
      />
    </div>
  );
}
