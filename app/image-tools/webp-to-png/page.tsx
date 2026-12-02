import type { Metadata } from "next";
import ConvertPngClient from "@/app/convertpng/ConvertPngClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free WebP to PNG Converter Online — Lossless & Instant | SnapImg",
  description:
    "Convert WebP to PNG online for free. Preserve transparency and download lossless 24-bit PNG files instantly with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/webp-to-png",
  },
  keywords: [
    "webp to png",
    "convert webp to png",
    "webp to png converter",
    "online webp to png",
    "free webp to png",
    "transparent webp to png",
    "batch webp to png",
  ],
  openGraph: {
    title: "Free WebP to PNG Converter Online — Lossless & Instant | SnapImg",
    description: "Convert WebP to PNG online for free with full alpha transparency support.",
    url: "https://snapimg.site/image-tools/webp-to-png",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg WebP to PNG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser WebP to PNG conversion tool preserving alpha transparency.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert WebP images to PNG?",
    a: "While WebP is great for websites, many desktop image editors, older Office applications, printing services, and social upload forms still require PNG or JPG. PNG also preserves transparent backgrounds losslessly.",
  },
  {
    q: "Does WebP to PNG preserve transparent backgrounds?",
    a: "Yes. SnapImg renders the full RGBA alpha channel onto an HTML5 Canvas and exports a 24-bit lossless PNG with transparent pixels intact.",
  },
  {
    q: "Are my WebP files uploaded to a server?",
    a: "No. Every conversion runs locally inside your browser with zero file uploads.",
  },
  {
    q: "Can I convert multiple WebP files at once?",
    a: "Yes. Drop multiple WebP images together and download them individually or as a single ZIP archive.",
  },
];

export default function WebpToPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert WebP to PNG Online</h1>
        <p className="tool-hero-desc">
          Turn downloaded Google WebP images into universally supported, lossless PNG files with transparency preserved. 100% private in your browser.
        </p>
      </div>

      <ConvertPngClient />

      <ToolSeoContent
        toolName="WebP to PNG Converter"
        category="Image Tools"
        description="Fast client-side WebP to PNG converter that preserves alpha transparency and full pixel fidelity without server uploads."
        inputFormats={["WebP", "JPG", "GIF", "AVIF", "BMP"]}
        outputFormats={["PNG (Lossless 24-bit)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more .webp images into the upload zone above.",
          },
          {
            step: "Step 2",
            instruction: "SnapImg decodes and exports each WebP file to lossless PNG automatically.",
          },
          {
            step: "Step 3",
            instruction: "Download your PNG images individually or save all of them in a single ZIP.",
          },
        ]}
        features={[
          {
            title: "Full Alpha Transparency",
            description: "Keeps transparent stickers, logos, and cutouts crisp without adding unwanted solid backgrounds.",
          },
          {
            title: "Zero Server Uploads",
            description: "All decoding and PNG encoding executes locally on your device.",
          },
          {
            title: "Batch ZIP Export",
            description: "Convert dozens of saved WebP downloads in one go and download as a ZIP.",
          },
        ]}
        useCases={[
          {
            title: "Editing Saved Web Graphics",
            description: "Convert WebP assets saved from Chrome into PNGs for Photoshop, Illustrator, PowerPoint, or Canva.",
          },
          {
            title: "Logos & Stickers",
            description: "Preserve clean transparent edges when converting web icons and UI badges.",
          },
          {
            title: "Print & Document Insertion",
            description: "Ensure compatibility with Word documents, Google Docs, and print workflows.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "WebP to JPG Converter",
            description: "Convert WebP photos into compact universal JPEG files.",
            href: "/image-tools/webp-to-jpg",
          },
          {
            name: "Image Compressor",
            description: "Reduce PNG and JPG sizes by up to 80%.",
            href: "/compressimages",
          },
          {
            name: "Image Resizer",
            description: "Scale image dimensions cleanly in pixels or percentages.",
            href: "/image-tools/image-resizer",
          },
        ]}
        proTips={[
          "For photographs without transparency, WebP to JPG produces much smaller files than PNG.",
        ]}
      />
    </div>
  );
}
