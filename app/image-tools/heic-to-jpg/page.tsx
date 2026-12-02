import type { Metadata } from "next";
import HeicConverterClient from "@/app/image-tools/HeicConverterClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free HEIC to JPG Converter Online — iPhone Photo Converter | SnapImg",
  description:
    "Convert Apple HEIC and HEIF photos to universal JPG online for free. Batch convert iPhone images directly in your browser with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/heic-to-jpg",
  },
  keywords: [
    "heic to jpg",
    "convert heic to jpg",
    "heic to jpg converter",
    "iphone photo to jpg",
    "heif to jpg",
    "free heic converter",
    "heic to jpeg online",
    "batch heic to jpg",
  ],
  openGraph: {
    title: "Free HEIC to JPG Converter Online — iPhone Photo Converter | SnapImg",
    description: "Convert Apple HEIC and HEIF photos to universal JPG directly in your browser.",
    url: "https://snapimg.site/image-tools/heic-to-jpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg HEIC to JPG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser Apple HEIC/HEIF to JPG converter with batch ZIP export and zero server uploads.",
};

const FAQ_ITEMS = [
  {
    q: "Why do iPhones save photos as HEIC files?",
    a: "Apple uses the High Efficiency Image Container (HEIC) format on iOS and macOS because it captures the same photo quality at roughly half the file size of JPEG. However, many Windows apps, web forms, and older devices still require standard JPG files.",
  },
  {
    q: "Are my private iPhone HEIC photos uploaded to a server?",
    a: "Never. SnapImg decodes your HEIC and HEIF files entirely inside your web browser using client-side WebAssembly. Your personal photos stay 100% on your own device.",
  },
  {
    q: "Can I convert multiple HEIC files to JPG at once?",
    a: "Yes. Drop as many HEIC or HEIF photos as you like and download them individually or together in a single ZIP archive.",
  },
  {
    q: "Can I also convert HEIC to PNG or WebP here?",
    a: "Yes. Use the Output Format selector in the right sidebar to switch between JPG, lossless PNG, and modern WebP at any time.",
  },
];

export default function HeicToJpgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert HEIC to JPG Online</h1>
        <p className="tool-hero-desc">
          Turn iPhone HEIC and HEIF photos into universally compatible JPG images instantly. 100% private in-browser conversion with batch ZIP export.
        </p>
      </div>

      <HeicConverterClient defaultFormat="jpg" />

      <ToolSeoContent
        toolName="HEIC to JPG Converter"
        category="Image Tools"
        description="Private, browser-based Apple HEIC and HEIF decoder engineered for instant conversion to universal JPEG without uploading personal photos."
        inputFormats={["HEIC", "HEIF"]}
        outputFormats={["JPG / JPEG", "PNG", "WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more .heic or .heif photos from your iPhone, iPad, or Mac into the box above.",
          },
          {
            step: "Step 2",
            instruction: "SnapImg automatically decodes each HEIC container locally and adjusts output quality to your slider setting.",
          },
          {
            step: "Step 3",
            instruction: "Download individual JPG photos or click Download All to save the entire batch as a ZIP file.",
          },
        ]}
        features={[
          {
            title: "Works on Windows, Mac & Linux",
            description: "Open and convert Apple HEIC photos in Chrome, Edge, Safari, or Firefox without installing Windows codecs.",
          },
          {
            title: "100% Client-Side Privacy",
            description: "Personal family and camera roll photos never leave your device—everything decodes in local memory.",
          },
          {
            title: "Adjustable JPEG Quality",
            description: "Fine-tune output quality from 60% to 100% or switch directly to lossless PNG or lightweight WebP.",
          },
        ]}
        useCases={[
          {
            title: "Uploading iPhone Photos to Web Forms",
            description: "Convert camera roll HEIC images to standard JPG for job portals, visa applications, and government websites.",
          },
          {
            title: "Sharing on Windows & Android",
            description: "Ensure photos open seamlessly in older Windows image viewers, PowerPoint decks, and email clients.",
          },
          {
            title: "E-Commerce & Marketplace Listings",
            description: "Prepare product snapshots taken on iPhone for Shopify, Etsy, Amazon, or social media uploads.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "HEIC to PNG Converter",
            description: "Convert iPhone HEIC images to lossless 24-bit PNG.",
            href: "/image-tools/heic-to-png",
          },
          {
            name: "Image Compressor",
            description: "Shrink converted JPG file sizes by up to 80% for fast sharing.",
            href: "/compressimages",
          },
          {
            name: "Image Cropper & Rotator",
            description: "Crop, rotate, and straighten photos right in your browser.",
            href: "/image-tools/image-cropper",
          },
        ]}
        proTips={[
          "Set output quality between 88% and 92% for virtually indistinguishable visual clarity at much smaller file sizes.",
          "After converting, use the Next Actions panel to compress or assemble your photos into a PDF document in one click.",
        ]}
      />
    </div>
  );
}
