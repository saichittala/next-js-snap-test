import type { Metadata } from "next";
import ConvertJpgClient from "./ConvertJpgClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Convert to JPG — Free Online Image Converter | SnapIMG",
  description:
    "Convert PNG, WebP, GIF, and other graphics to clean, high-quality JPG online for free. Fast batch processing, adjustable quality, and 100% private in-browser conversion.",
  alternates: {
    canonical: "https://snapimg.site/convertjpg",
  },
  keywords: [
    "convert to JPG",
    "JPG converter",
    "online JPG converter",
    "free JPG converter",
    "convert PNG to JPG",
    "convert WebP to JPG",
    "convert GIF to JPG",
    "best JPG converter online",
    "batch jpg converter"
  ],
  openGraph: {
    title: "Convert to JPG — Free Online Image Converter | SnapIMG",
    description: "Convert PNG, WebP, GIF, and other images to JPG online for free with SnapIMG. 100% client-side privacy.",
    url: "https://snapimg.site/convertjpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Convert to JPG",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser image to JPG converter with batch conversion and zero server uploads.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert images to JPG format?",
    a: "JPEG is the most widely supported digital image format in the world. It provides exceptional compression ratios for photography, portraits, and scenery, ensuring rapid loading across older browsers, email systems, and smart TVs.",
  },
  {
    q: "What happens to transparent backgrounds when converting PNG to JPG?",
    a: "Because the JPEG standard does not include an alpha transparency channel, transparent pixels are automatically and cleanly rendered with a crisp solid white background.",
  },
  {
    q: "Can I convert multiple files simultaneously?",
    a: "Yes. SnapImg supports concurrent multi-file batch conversion. Upload dozens of files and download them individually or as a single consolidated ZIP archive.",
  },
  {
    q: "Are my files stored or inspected on your servers?",
    a: "No. All conversions execute directly within your web browser using HTML5 Canvas and native JavaScript APIs. Your images are never transmitted to any external server.",
  },
];

export default function ConvertJpgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert Images to JPG Online</h1>
        <p className="tool-hero-desc">
          Convert PNG, WebP, GIF, and modern graphics into universally compatible JPG images. Ultra-fast, private, and free without limits.
        </p>
      </div>

      <ConvertJpgClient />

      <ToolSeoContent
        toolName="Convert to JPG"
        category="Image Tools"
        description="Universal client-side image-to-JPEG conversion tool engineered for high compatibility, fast batch throughput, and zero-knowledge data privacy."
        inputFormats={["PNG", "WebP", "GIF", "BMP", "TIFF", "SVG"]}
        outputFormats={["JPG / JPEG (24-bit sRGB)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your PNG, WebP, or GIF images into the conversion area.",
          },
          {
            step: "Step 2",
            instruction: "Inspect image thumbnails and preview your files before processing.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to JPG' to process locally and download your compact JPG files.",
          },
        ]}
        features={[
          "Universal compatibility across all desktop, mobile, email, and smart TV platforms",
          "Automated solid white background generation for transparent PNG and WebP assets",
          "Batch multi-image processing with automated ZIP file packaging",
          "Zero server transmission — processed 100% locally in your browser memory",
        ]}
        specifications={[
          { label: "Standard", value: "ISO/IEC 10918-1 JPEG Specification" },
          { label: "Color Profile", value: "sRGB 24-bit (8 bits per channel)" },
          { label: "Execution Environment", value: "HTML5 Canvas Client Engine" },
          { label: "Storage & Retention", value: "Zero Storage (No Server Uploads)" },
          { label: "Usage Limits", value: "100% Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Universal Email Newsletters",
            desc: "Ensure images in corporate email blasts and HTML newsletters render flawlessly across older versions of Microsoft Outlook.",
          },
          {
            title: "Government & Job Applications",
            desc: "Many official portal forms strictly require JPG/JPEG document uploads and reject PNG or WebP files.",
          },
          {
            title: "Photo Printing & Kiosks",
            desc: "Prepare photographs for in-store digital printing kiosks and photo lab machines that only read standard JPEG files.",
          },
          {
            title: "Digital Photography Sharing",
            desc: "Convert high-overhead uncompressed graphics into compact JPGs for rapid messaging through WhatsApp, Telegram, or SMS.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Transparent background turned black",
            solution: "SnapImg defaults transparent pixels to clean white. If your source had unusual RGBA color premultiplication, ensure you select our standard white canvas render.",
          },
          {
            title: "Image appears softer than original PNG",
            solution: "JPEG is lossy by nature. For line art, logos, and screenshots where sharp vector-like edges are needed, keep the files in PNG format.",
          },
          {
            title: "Mobile browser crashes during batch upload",
            solution: "Smartphones with 4GB RAM may struggle with 50+ RAW camera files at once. Upload in smaller batches of 10 to 15 images.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Convert to PNG", href: "/convertpng", desc: "Convert images to lossless PNG with transparency" },
          { name: "Convert to WebP", href: "/convertwebp", desc: "Compress images up to 80% with next-gen WebP" },
          { name: "Compress Images", href: "/compressimages", desc: "Shrink JPG file sizes without losing quality" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
        ]}
      />
    </div>
  );
}
