import type { Metadata } from "next";
import ConvertPngClient from "@/app/convertpng/ConvertPngClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free JPG to PNG Converter Online — 100% Private | SnapImg",
  description:
    "Convert JPG to PNG online for free. Drag and drop JPG images and download lossless 24-bit transparent PNGs instantly with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/jpg-to-png",
  },
  keywords: [
    "jpg to png",
    "convert jpg to png",
    "jpg to png converter",
    "online jpg to png",
    "free jpg to png converter",
    "lossless png",
    "high quality jpg to png",
    "image converter"
  ],
  openGraph: {
    title: "Free JPG to PNG Converter Online — 100% Private | SnapImg",
    description: "Convert JPG to PNG online for free with instant lossless export.",
    url: "https://snapimg.site/image-tools/jpg-to-png",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg JPG to PNG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser JPG to PNG conversion tool with zero server uploads.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert JPG to PNG format?",
    a: "JPEG is a lossy compressed format that introduces compression artifacts on text and sharp graphics. Converting to PNG provides a lossless container, allowing you to edit without re-compression degradation and add transparent elements.",
  },
  {
    q: "Are my JPG images uploaded to any remote server?",
    a: "No. SnapImg processes your JPG files entirely within your web browser using HTML5 Canvas and memory buffers. Your images never leave your local device.",
  },
  {
    q: "Will converting JPG to PNG improve image quality?",
    a: "Converting to PNG halts further generation loss and ensures sharp edge preservation during editing. However, existing JPEG compression artifacts cannot be magically removed without using our AI Photo Enhancer.",
  },
  {
    q: "Can I convert multiple JPG files simultaneously?",
    a: "Yes. SnapImg supports multi-file batch conversion. Drop dozens of JPG files into the tool and download all converted PNGs in one click.",
  },
];

export default function JpgToPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert JPG to PNG Online</h1>
        <p className="tool-hero-desc">
          Transform standard JPEG photos into lossless 24-bit PNG images. 100% private in-browser conversion with batch support.
        </p>
      </div>

      <ConvertPngClient />

      <ToolSeoContent
        toolName="JPG to PNG Converter"
        category="Image Tools"
        description="High-fidelity client-side JPEG to PNG conversion tool engineered for web designers, photographers, and graphics professionals."
        inputFormats={["JPG", "JPEG"]}
        outputFormats={["PNG (Lossless 24-bit)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more JPG/JPEG files into the conversion box above.",
          },
          {
            step: "Step 2",
            instruction: "Click 'Convert to PNG'. Your browser renders and rasterizes pixels into lossless PNG buffers.",
          },
          {
            step: "Step 3",
            instruction: "Download your individual PNG files or save the entire batch in a single click.",
          },
        ]}
        features={[
          {
            title: "Lossless Pixel Fidelity",
            description: "Preserves full dynamic range, sharp vector contrast, and prevent generation loss during subsequent edits.",
          },
          {
            title: "100% Client-Side Privacy",
            description: "No file uploads or server queues. Your personal or confidential images never leave your physical device.",
          },
          {
            title: "High-Volume Batch Processing",
            description: "Convert dozens of JPEG files at once utilizing multi-threaded browser rendering.",
          },
        ]}
        useCases={[
          {
            title: "Graphic Design & Masking",
            description: "Prepare photos for layer masking, cutouts, and compositing inside Adobe Photoshop or Figma.",
          },
          {
            title: "Web Asset Preparation",
            description: "Convert screenshots and icons to PNG to prevent JPEG ringing artifacts and color smearing.",
          },
          {
            title: "Print & Document Publishing",
            description: "Standardize imagery for high-resolution vector PDF brochures and presentations.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "PNG to JPG Converter",
            description: "Convert heavy transparent PNGs into compact JPEG files.",
            href: "/image-tools/png-to-jpg",
          },
          {
            name: "Image Compressor",
            description: "Shrink PNG and JPG file sizes by up to 80% without visible quality loss.",
            href: "/compressimages",
          },
          {
            name: "Background Remover",
            description: "Isolate subjects and create transparent cutouts automatically with AI.",
            href: "/removebg",
          },
        ]}
        proTips={[
          "For photographic artwork, consider converting to WebP if your primary goal is reducing web bandwidth while preserving transparent channels.",
          "Batch conversion of 50+ images executes fastest on desktop browsers with hardware acceleration enabled.",
        ]}
      />
    </div>
  );
}
