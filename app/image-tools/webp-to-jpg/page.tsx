import type { Metadata } from "next";
import ConvertJpgClient from "@/app/convertjpg/ConvertJpgClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free WebP to JPG Converter Online — Fast & Private | SnapImg",
  description:
    "Convert WebP to JPG online for free. Turn saved WebP images into universal JPEG photos instantly with customizable quality and zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/webp-to-jpg",
  },
  keywords: [
    "webp to jpg",
    "convert webp to jpg",
    "webp to jpg converter",
    "webp to jpeg",
    "online webp to jpg",
    "free webp to jpg",
    "batch webp to jpg",
  ],
  openGraph: {
    title: "Free WebP to JPG Converter Online — Fast & Private | SnapImg",
    description: "Convert WebP to JPG online for free with customizable compression quality.",
    url: "https://snapimg.site/image-tools/webp-to-jpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg WebP to JPG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser WebP to JPG converter with adjustable JPEG quality.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert WebP to JPG?",
    a: "Many websites, email tools, and legacy software still reject .webp files. Converting WebP to JPG gives you universal compatibility across every device, app, and upload portal.",
  },
  {
    q: "What happens if my WebP image has a transparent background?",
    a: "Because JPEG does not support transparency, transparent areas are filled with a clean white background automatically. Use WebP to PNG if you need to keep transparency.",
  },
  {
    q: "Are my images uploaded anywhere?",
    a: "Never. All processing takes place in your own browser memory with zero network uploads.",
  },
  {
    q: "Can I adjust the output JPG file size and quality?",
    a: "Yes. Use the built-in quality controls to balance crisp photographic detail and lightweight file size.",
  },
];

export default function WebpToJpgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert WebP to JPG Online</h1>
        <p className="tool-hero-desc">
          Convert modern WebP downloads into universal, lightweight JPEG photos in seconds. 100% private in-browser batch conversion.
        </p>
      </div>

      <ConvertJpgClient />

      <ToolSeoContent
        toolName="WebP to JPG Converter"
        category="Image Tools"
        description="High-speed client-side WebP to JPEG converter built to make web-downloaded images work everywhere."
        inputFormats={["WebP", "PNG", "GIF", "AVIF", "BMP"]}
        outputFormats={["JPG / JPEG"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more .webp images into the conversion box above.",
          },
          {
            step: "Step 2",
            instruction: "SnapImg converts your images locally to standard JPEG format automatically.",
          },
          {
            step: "Step 3",
            instruction: "Download your converted JPG images or save the batch as a ZIP file.",
          },
        ]}
        features={[
          {
            title: "Universal Compatibility",
            description: "Export standard JPEGs accepted by every phone, printer, portal, and editor.",
          },
          {
            title: "Clean White Matte",
            description: "Automatically composites transparent WebP areas onto a crisp white background.",
          },
          {
            title: "Zero Uploads Required",
            description: "Runs 100% inside your browser for instant speed and total privacy.",
          },
        ]}
        useCases={[
          {
            title: "Portal & Form Uploads",
            description: "Convert WebP files before uploading to portals that only accept .jpg or .jpeg.",
          },
          {
            title: "Sharing Photos",
            description: "Ensure images preview properly in older messaging apps, PDFs, and email clients.",
          },
          {
            title: "Batch Web Asset Conversion",
            description: "Convert multiple WebP product photos into JPG in one batch.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "WebP to PNG Converter",
            description: "Convert WebP to lossless PNG while preserving transparent backgrounds.",
            href: "/image-tools/webp-to-png",
          },
          {
            name: "HEIC to JPG Converter",
            description: "Convert iPhone HEIC photos to standard JPG format.",
            href: "/image-tools/heic-to-jpg",
          },
          {
            name: "Image Compressor",
            description: "Compress JPG and PNG images up to 80% smaller.",
            href: "/compressimages",
          },
        ]}
        proTips={[
          "Need transparency preserved? Use our WebP to PNG converter instead.",
        ]}
      />
    </div>
  );
}
