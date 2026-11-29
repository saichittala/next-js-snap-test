import type { Metadata } from "next";
import ImageResizerClient from "./ImageResizerClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Online Image Resizer — Resize Dimensions in Pixels | SnapImg",
  description:
    "Resize images online for free. Scale PNG, JPG, WebP, and SVG dimensions in pixels or percentages with aspect ratio lock and zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/image-resizer",
  },
  keywords: [
    "image resizer",
    "resize image online",
    "free image resizer",
    "resize png",
    "resize jpg",
    "change image dimensions",
    "scale image online",
    "photo resizer"
  ],
  openGraph: {
    title: "Free Online Image Resizer — Resize Dimensions in Pixels | SnapImg",
    description: "Resize images online for free with aspect ratio lock and zero uploads.",
    url: "https://snapimg.site/image-tools/image-resizer",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image Resizer",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser image resizing tool with pixel scaling and aspect ratio preservation.",
};

const FAQ_ITEMS = [
  {
    q: "Can I resize an image without losing quality?",
    a: "Scaling down (reducing dimensions) retains sharpness and decreases file size. Scaling up (enlarging) uses browser bicubic interpolation, though for substantial 2x–4x enlargements without pixelation, our AI Photo Enhancer is recommended.",
  },
  {
    q: "How does the aspect ratio lock work?",
    a: "When the lock icon is active, changing the width automatically updates the height proportionally (and vice versa), ensuring your image is never squished or stretched.",
  },
  {
    q: "Are my photos uploaded to external servers?",
    a: "No. All resizing calculations and canvas rasterizations occur inside your local web browser. Your images remain 100% private.",
  },
  {
    q: "What output formats are supported?",
    a: "You can export your resized image directly into PNG (lossless with transparency), JPEG (compact with custom quality), or modern WebP format.",
  },
];

export default function ImageResizerPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Online Image Resizer</h1>
        <p className="tool-hero-desc">
          Resize image dimensions in pixels or percentages. Maintain exact aspect ratio, choose your output format, and export instantly without server uploads.
        </p>
      </div>

      <ImageResizerClient />

      <ToolSeoContent
        toolName="Image Resizer"
        category="Image Tools"
        description="Fast, precise in-browser image dimension scaling tool with bicubic smoothing, percentage presets, and multi-format export."
        inputFormats={["PNG", "JPG", "JPEG", "WebP", "GIF", "SVG"]}
        outputFormats={["PNG", "JPG", "WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your image into the dropzone or select a file from your device.",
          },
          {
            step: "Step 2",
            instruction: "Enter your custom target width or height, or click a quick percentage preset (25%, 50%, 75%, 200%).",
          },
          {
            step: "Step 3",
            instruction: "Select output format (PNG, JPG, or WebP), click 'Apply New Size', and download your resized file.",
          },
        ]}
        features={[
          {
            title: "Proportional Aspect Ratio Lock",
            description: "Automatically adjusts opposite dimensions in real time so your graphics never distort.",
          },
          {
            title: "Bicubic Pixel Interpolation",
            description: "High-grade smoothing prevents jagged edges and artifacts when resizing complex photography.",
          },
          {
            title: "100% Local Sandbox Execution",
            description: "Zero network latency and absolute privacy—your images are processed in client memory.",
          },
        ]}
        useCases={[
          {
            title: "Social Media Profiles & Banners",
            description: "Resize photos to exact pixel dimensions required for YouTube thumbnails (1280x720) or Instagram (1080x1080).",
          },
          {
            title: "Email & Web Page Optimization",
            description: "Downscale massive 6000px digital camera photos to web-friendly 1200px widths before publishing.",
          },
          {
            title: "Passport & Identity Photo Specs",
            description: "Adjust photography dimensions to conform to precise visa and identification portal guidelines.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "Image Compressor",
            description: "Reduce file sizes without altering physical pixel dimensions.",
            href: "/compressimages",
          },
          {
            name: "Convert to WebP",
            description: "Convert photos to lightweight WebP format for fast web delivery.",
            href: "/convertwebp",
          },
          {
            name: "AI Photo Enhancer",
            description: "Enlarge images up to 4x using neural super-resolution to prevent blurriness.",
            href: "/enhance",
          },
        ]}
        proTips={[
          "For web display, resizing images to the maximum rendered container width (e.g. 1200px or 1600px) is the single most effective way to eliminate wasted bandwidth.",
          "When resizing graphics with transparent backgrounds, always choose PNG or WebP as the output format.",
        ]}
      />
    </div>
  );
}
