import type { Metadata } from "next";
import ConvertPngClient from "./ConvertPngClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Convert to PNG — Free Online Lossless Image Converter | SnapIMG",
  description:
    "Convert JPG, WebP, GIF, and other image formats to high-quality PNG online for free. Lossless quality, full alpha transparency preservation, and zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/convertpng",
  },
  keywords: [
    "convert to PNG",
    "PNG converter",
    "online PNG converter",
    "free PNG converter",
    "convert JPG to PNG",
    "convert WebP to PNG",
    "convert GIF to PNG",
    "best PNG converter online",
    "high-quality PNG converter",
    "transparent PNG converter"
  ],
  openGraph: {
    title: "Convert to PNG — Free Online Lossless Image Converter | SnapIMG",
    description: "Convert images to PNG format online for free with SnapIMG. Lossless quality and full privacy.",
    url: "https://snapimg.site/convertpng",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Convert to PNG",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser image to PNG converter preserving lossless image quality and alpha transparency.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert images to PNG format?",
    a: "PNG is a lossless bitmap format that preserves every pixel with 100% precision and supports 8-bit alpha transparency. It is the premier standard for website logos, user interface assets, illustrations, and screenshots containing fine typography.",
  },
  {
    q: "Will converting a JPG to PNG improve its image quality?",
    a: "Converting from JPG to PNG prevents any further loss of image quality during future edits and saves. However, compression artifacts already baked into the original JPG cannot be automatically undone by format conversion alone (use our AI Photo Enhancer for restoration).",
  },
  {
    q: "Can I convert multiple images at once?",
    a: "Yes. SnapImg supports batch conversions. Drop dozens of images simultaneously; they are processed concurrently in your browser and can be downloaded individually or as a single consolidated ZIP archive.",
  },
  {
    q: "Are my confidential images uploaded to your servers?",
    a: "No. SnapImg uses modern HTML5 Canvas and WebAssembly to convert image bytes entirely inside your local device's web browser. Your private pictures never leave your computer.",
  },
];

export default function ConvertPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert Images to PNG Online</h1>
        <p className="tool-hero-desc">
          Transform JPG, WebP, GIF, and other graphics into crisp, lossless PNGs with complete transparency support. 100% client-side with zero data transmission.
        </p>
      </div>

      <ConvertPngClient />

      <ToolSeoContent
        toolName="Convert to PNG"
        category="Image Tools"
        description="High-fidelity client-side image converter producing lossless PNG assets with 32-bit RGBA transparency support and multi-file batch processing."
        inputFormats={["JPG", "JPEG", "WebP", "GIF", "BMP", "TIFF"]}
        outputFormats={["PNG (Lossless 32-bit RGBA)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your JPG, WebP, or GIF images into the conversion dropzone.",
          },
          {
            step: "Step 2",
            instruction: "Review the uploaded image list and inspect preview thumbnails.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to PNG' to process immediately in browser memory and download your lossless files.",
          },
        ]}
        features={[
          "Lossless PNG encoding preserving 100% of color values without compression artifacts",
          "Full alpha transparency channel retention for logos, icons, and UI components",
          "Concurrent multi-image batch conversion with one-click ZIP packaging",
          "Strict zero-storage architecture — files never touch remote cloud servers",
        ]}
        specifications={[
          { label: "Color Depth", value: "32-bit Truecolor RGBA" },
          { label: "Compression Engine", value: "DEFLATE / UPNG In-Browser Pipeline" },
          { label: "Transparency Support", value: "8-bit Alpha Channel (256 levels)" },
          { label: "Processing Location", value: "Client-Side Browser Sandbox" },
          { label: "Pricing & Limits", value: "100% Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Brand Logos & Vector Renders",
            desc: "Convert vector design exports or JPG logos into transparent PNGs for seamless placement on website headers and dark mode footers.",
          },
          {
            title: "UI Design & App Icons",
            desc: "Export game sprites, mobile app icons, and software interface mockups requiring pixel-perfect sharpness.",
          },
          {
            title: "Screenshots with Small Text",
            desc: "Avoid the blurry mosquito noise and color bleeding that JPEG introduces around crisp UI typography and code snippets.",
          },
          {
            title: "Digital Art & Transparent Cutouts",
            desc: "Save background-removed portraits, product cutouts, and digital illustrations with smooth transparent drop shadows.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "File size is larger than the original JPG",
            solution: "PNG is a lossless format that does not discard visual detail. If you need smaller file sizes for photos, consider converting to WebP instead.",
          },
          {
            title: "Background turned white instead of transparent",
            solution: "Standard JPGs do not support transparency. If your source image was a JPG with a white background, use our AI Background Remover before converting to PNG.",
          },
          {
            title: "Colors appear slightly washed out",
            solution: "Ensure your original file was saved in the standard sRGB color profile rather than Adobe RGB or CMYK for accurate web browser display.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Convert to JPG", href: "/convertjpg", desc: "Convert PNG and WebP images to lightweight JPGs" },
          { name: "Convert to WebP", href: "/convertwebp", desc: "Compress images up to 80% with next-gen WebP" },
          { name: "Compress Images", href: "/compressimages", desc: "Shrink PNG file size while preserving transparency" },
          { name: "Remove Background", href: "/removebg", desc: "AI-powered neural background cutout" },
        ]}
      />
    </div>
  );
}
