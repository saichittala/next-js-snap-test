import type { Metadata } from "next";
import HeicConverterClient from "@/app/image-tools/HeicConverterClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free HEIC to PNG Converter Online — Lossless & Private | SnapImg",
  description:
    "Convert iPhone HEIC and HEIF photos to lossless PNG online for free. Batch convert with instant preview, zero quality loss, and zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/heic-to-png",
  },
  keywords: [
    "heic to png",
    "convert heic to png",
    "heic to png converter",
    "heif to png",
    "iphone heic to png",
    "free heic to png",
    "lossless heic converter",
    "batch heic to png",
  ],
  openGraph: {
    title: "Free HEIC to PNG Converter Online — Lossless & Private | SnapImg",
    description: "Convert Apple HEIC and HEIF images to lossless PNG directly in your browser.",
    url: "https://snapimg.site/image-tools/heic-to-png",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg HEIC to PNG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser Apple HEIC/HEIF to lossless PNG converter with batch ZIP export.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert HEIC to PNG instead of JPG?",
    a: "PNG uses lossless compression, meaning it preserves every decoded pixel without introducing new JPEG compression artifacts. It is ideal when you plan to edit the image further in Photoshop or Figma, or remove its background.",
  },
  {
    q: "Do my HEIC images stay private?",
    a: "Yes. SnapImg decodes every HEIC file locally in your browser via WebAssembly. Zero files are uploaded or stored on external servers.",
  },
  {
    q: "Can I convert a whole folder of HEIC photos to PNG?",
    a: "Yes. Drop multiple .heic or .heif files together and download the entire converted set as a single ZIP archive.",
  },
  {
    q: "Will PNG files be larger than the original HEIC file?",
    a: "Yes, because HEIC uses high-efficiency compression while PNG is lossless. If you need smaller files for email or web upload, switch the format selector to JPG or WebP.",
  },
];

export default function HeicToPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert HEIC to PNG Online</h1>
        <p className="tool-hero-desc">
          Convert Apple HEIC and HEIF photos into lossless 24-bit PNG images with zero further compression loss. 100% private in your browser.
        </p>
      </div>

      <HeicConverterClient defaultFormat="png" />

      <ToolSeoContent
        toolName="HEIC to PNG Converter"
        category="Image Tools"
        description="Lossless in-browser HEIC and HEIF to PNG converter built for designers, photographers, and everyday iPhone users."
        inputFormats={["HEIC", "HEIF"]}
        outputFormats={["PNG (Lossless 24-bit)", "JPG", "WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop your .heic or .heif photos into the upload zone above.",
          },
          {
            step: "Step 2",
            instruction: "Wait a moment while your browser decodes each HEIC image into a lossless PNG file.",
          },
          {
            step: "Step 3",
            instruction: "Download your converted PNG images individually or save all of them in a single ZIP.",
          },
        ]}
        features={[
          {
            title: "Zero Re-Compression Loss",
            description: "Export decoded HEIC pixels into a clean lossless PNG container ready for editing and cutouts.",
          },
          {
            title: "100% Local Processing",
            description: "Keep sensitive personal and client photos completely off third-party cloud servers.",
          },
          {
            title: "Instant Workflow Handoff",
            description: "Send converted PNGs straight into SnapImg Background Remover, Image Resizer, or Compressor.",
          },
        ]}
        useCases={[
          {
            title: "Design & Background Removal",
            description: "Convert iPhone product shots to lossless PNG before running AI background removal or masking.",
          },
          {
            title: "High-Fidelity Archiving",
            description: "Store editable lossless copies of important screenshots, documents, and scans.",
          },
          {
            title: "Cross-Platform Compatibility",
            description: "Share iOS images with Windows, Linux, and web tools that do not recognize HEIC.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "HEIC to JPG Converter",
            description: "Convert iPhone HEIC photos to compact, universal JPG files.",
            href: "/image-tools/heic-to-jpg",
          },
          {
            name: "Background Remover",
            description: "Remove backgrounds from your converted PNG photos automatically.",
            href: "/removebg",
          },
          {
            name: "Image Compressor",
            description: "Optimize PNG and JPG sizes without visible quality loss.",
            href: "/compressimages",
          },
        ]}
        proTips={[
          "Need smaller file sizes for web forms? Switch the Output Format toggle in the sidebar to JPG or WebP without re-uploading.",
          "You can send your converted PNGs straight to the Background Remover from the Next Actions panel.",
        ]}
      />
    </div>
  );
}
