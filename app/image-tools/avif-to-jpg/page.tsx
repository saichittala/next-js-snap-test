import type { Metadata } from "next";
import ConvertJpgClient from "@/app/convertjpg/ConvertJpgClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free AVIF to JPG Converter Online — Instant & Private | SnapImg",
  description:
    "Convert AVIF images to universal JPG online for free. Turn next-gen .avif files into standard JPEG photos directly in your browser with zero uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/avif-to-jpg",
  },
  keywords: [
    "avif to jpg",
    "convert avif to jpg",
    "avif to jpg converter",
    "avif to jpeg",
    "free avif converter",
    "online avif to jpg",
  ],
  openGraph: {
    title: "Free AVIF to JPG Converter Online — Instant & Private | SnapImg",
    description: "Convert AVIF images to universal JPG directly in your browser.",
    url: "https://snapimg.site/image-tools/avif-to-jpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg AVIF to JPG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser AVIF to JPG converter with batch ZIP export.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert AVIF to JPG?",
    a: "AVIF is a modern ultra-compressed format used by many websites, but most desktop editors, email apps, and upload forms still do not accept .avif files. Converting to JPG ensures universal compatibility.",
  },
  {
    q: "Are my AVIF files uploaded to a server?",
    a: "No. Modern browsers decode AVIF natively in memory, and SnapImg converts them to JPG completely locally.",
  },
  {
    q: "Can I batch convert multiple AVIF images?",
    a: "Yes. Drop multiple .avif files and download all converted JPGs individually or inside a single ZIP file.",
  },
];

export default function AvifToJpgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert AVIF to JPG Online</h1>
        <p className="tool-hero-desc">
          Convert modern .avif images into universally compatible JPG photos instantly. 100% private in-browser conversion.
        </p>
      </div>

      <ConvertJpgClient />

      <ToolSeoContent
        toolName="AVIF to JPG Converter"
        category="Image Tools"
        description="Instant client-side AVIF to JPEG converter that turns next-gen .avif downloads into universally accepted JPG files."
        inputFormats={["AVIF", "WebP", "PNG", "GIF", "BMP"]}
        outputFormats={["JPG / JPEG"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more .avif files into the dropzone above.",
          },
          {
            step: "Step 2",
            instruction: "Your browser decodes and exports each AVIF image to JPEG automatically.",
          },
          {
            step: "Step 3",
            instruction: "Download your converted JPG images or save the batch as a ZIP.",
          },
        ]}
        features={[
          {
            title: "Instant Browser Decoding",
            description: "No server round-trips—conversion completes in milliseconds locally.",
          },
          {
            title: "Universal Output",
            description: "Produces standard JPEG files ready for every editor, app, and form.",
          },
          {
            title: "Batch ZIP Support",
            description: "Convert multiple AVIF downloads at once.",
          },
        ]}
        useCases={[
          {
            title: "Opening Web Downloads",
            description: "Convert AVIF images saved from websites for use in Word, Photoshop, or social media.",
          },
          {
            title: "Email & Document Sharing",
            description: "Attach universal JPG files that open cleanly on any device.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "AVIF to PNG Converter",
            description: "Convert AVIF images to lossless PNG with transparency.",
            href: "/image-tools/avif-to-png",
          },
          {
            name: "HEIC to JPG Converter",
            description: "Convert iPhone HEIC photos to standard JPG.",
            href: "/image-tools/heic-to-jpg",
          },
          {
            name: "WebP to JPG Converter",
            description: "Convert Google WebP downloads to universal JPG.",
            href: "/image-tools/webp-to-jpg",
          },
        ]}
      />
    </div>
  );
}
