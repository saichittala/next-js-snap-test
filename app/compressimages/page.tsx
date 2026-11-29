import type { Metadata } from "next";
import CompressImagesClient from "./CompressImagesClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Image Compressor — Compress Images Online Without Quality Loss | SnapIMG",
  description:
    "Compress JPG, PNG, and WebP images online for free. Reduce image file size by up to 80% without visible quality degradation. Fast, secure, batch compression with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/compressimages",
  },
  keywords: [
    "compress images online",
    "image compressor",
    "reduce image size",
    "compress JPG",
    "compress PNG",
    "compress WebP",
    "online image optimizer",
    "free image compression",
    "best image compressor",
    "reduce image file size"
  ],
  openGraph: {
    title: "Free Image Compressor — Compress Images Online Without Quality Loss | SnapIMG",
    description: "Compress images online for free. Reduce JPG, PNG, and WebP file sizes instantly without quality loss. 100% private in-browser compression.",
    url: "https://snapimg.site/compressimages",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image Compressor",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser smart image compression tool reducing JPG, PNG, and WebP file sizes without quality loss.",
};

const FAQ_ITEMS = [
  {
    q: "How does SnapImg reduce file sizes without losing visible quality?",
    a: "SnapImg utilizes intelligent quantisation algorithms and removes redundant EXIF metadata (camera details, GPS tags, thumbnails) while preserving perceptual color accuracy and fine edges.",
  },
  {
    q: "How much file size reduction can I expect?",
    a: "Savings vary by format and original content. Unoptimized PNGs often compress by 60%–80%. Photographs in JPG format typically reduce by 40%–60% with zero noticeable visual difference.",
  },
  {
    q: "Can I compress multiple images simultaneously?",
    a: "Yes. SnapImg supports concurrent batch compression. You can upload dozens of photos at once and download them individually or as a single packaged ZIP file.",
  },
  {
    q: "Are my photos uploaded to an external server?",
    a: "No. SnapImg performs compression entirely inside your web browser's memory using HTML5 Canvas and UPNG technology. Your personal photographs remain 100% private on your device.",
  },
];

export default function CompressImagesPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Compress Images Online for Free</h1>
        <p className="tool-hero-desc">
          Reduce JPG, PNG, and WebP image file sizes by up to 80% without losing visual clarity. Faster websites, lighter email attachments, and complete privacy.
        </p>
      </div>

      <CompressImagesClient />

      <ToolSeoContent
        toolName="Image Compressor"
        category="Image Tools"
        description="Smart multi-format image compression engine optimizing JPG, PNG, and WebP payloads for high-speed web distribution and zero-knowledge privacy."
        inputFormats={["JPG", "JPEG", "PNG", "WebP"]}
        outputFormats={["Optimized JPG", "Optimized PNG", "Optimized WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your JPG, PNG, or WebP images into the compression area.",
          },
          {
            step: "Step 2",
            instruction: "Adjust your preferred compression quality settings or use our smart automatic balance.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Compress Images' to optimize locally and download your lightweight files.",
          },
        ]}
        features={[
          "Perceptual quantization algorithm retains sharp edges while stripping redundant metadata",
          "Supports both lossy and lossless optimization modes across JPG, PNG, and WebP",
          "Real-time file size comparison showing original vs compressed bytes and percentage saved",
          "100% in-browser processing with zero cloud data transmission",
        ]}
        specifications={[
          { label: "Algorithms", value: "Smart UPNG Quantization & MozJPEG Emulation" },
          { label: "Metadata Handling", value: "Strips EXIF, GPS, and redundant color profiles" },
          { label: "Batch Capability", value: "Up to 50 concurrent files" },
          { label: "Browser Privacy", value: "Local Sandbox Memory Only" },
          { label: "Cost", value: "Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Website Speed & SEO",
            desc: "Shrink hero banners and article photos to pass Google Core Web Vitals assessments with green scores.",
          },
          {
            title: "Email Attachments & Resumes",
            desc: "Prevent rejected emails by compressing portfolio PDFs and photo attachments under standard 20MB gateway limits.",
          },
          {
            title: "E-Commerce Stores",
            desc: "Speed up Shopify and WooCommerce catalog loading times, increasing mobile checkout completions.",
          },
          {
            title: "Cloud Storage Quota Savings",
            desc: "Halve Google Drive and Dropbox storage usage by compressing photo archives before backup.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Image appears slightly grainy",
            solution: "Increase the quality slider slightly to reduce quantization aggressiveness on complex gradients.",
          },
          {
            title: "File didn't shrink significantly",
            solution: "Images that have already been heavily optimized by professional software have little redundant data left to strip.",
          },
          {
            title: "Browser tab pauses during massive batches",
            solution: "For 50+ RAW camera files, compress in batches of 15–20 to ensure optimal browser responsiveness.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Convert to WebP", href: "/convertwebp", desc: "Convert images to Google's next-gen format" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
          { name: "Convert to PNG", href: "/convertpng", desc: "Convert to lossless transparent PNG" },
          { name: "Convert to JPG", href: "/convertjpg", desc: "Convert to universal JPG format" },
        ]}
      />
    </div>
  );
}
