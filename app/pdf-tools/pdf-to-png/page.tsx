import type { Metadata } from "next";
import PdfToImageClient from "../PdfToImageClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free PDF to PNG Converter — Lossless Transparent Page Extraction | SnapImg",
  description:
    "Convert PDF pages to lossless PNG images online for free. Extract individual pages or full documents with crisp typography, transparency, and zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/pdf-to-png",
  },
  keywords: [
    "pdf to png",
    "convert pdf to png",
    "pdf to transparent png",
    "extract pdf to png",
    "free pdf to png",
    "lossless pdf to image",
    "pdf to png high resolution",
    "export pdf as png"
  ],
  openGraph: {
    title: "Free PDF to PNG Converter — Lossless Transparent Page Extraction | SnapImg",
    description: "Convert PDF pages into high-resolution, lossless PNG images. Client-side, free, and private.",
    url: "https://snapimg.site/pdf-tools/pdf-to-png",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg PDF to PNG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free client-side PDF to lossless PNG converter rendering pages with full pixel fidelity.",
};

const FAQ_ITEMS = [
  {
    q: "Why choose PNG over JPG when converting from PDF?",
    a: "PNG uses lossless compression and supports transparency. Unlike JPG, which can introduce compression artifacts around text and line art, PNG preserves razor-sharp edges on typography, logos, and technical diagrams.",
  },
  {
    q: "Can I download all converted PNG pages together?",
    a: "Yes. Once all pages are rasterized in your browser, click 'Download All Pages as ZIP' to download every page as a high-resolution PNG file in a single zip archive.",
  },
  {
    q: "Are my documents secure during the conversion?",
    a: "100% secure. SnapImg processes your PDF entirely within your local browser's memory using HTML5 Canvas and WebAssembly. Nothing is ever sent to or stored on our servers.",
  },
  {
    q: "What maximum resolution is supported?",
    a: "You can select up to 3x (300 DPI Ultra HD), rendering standard letter/A4 pages at over 2400 x 3300 pixels for pristine graphic reproduction.",
  },
];

export default function PdfToPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free PDF to PNG Converter</h1>
        <p className="tool-hero-desc">
          Extract PDF pages into lossless PNG images. Ideal for sharp diagrams, charts, and text-heavy presentations. Fast, private, and unlimited.
        </p>
      </div>

      <PdfToImageClient defaultFormat="png" />

      <ToolSeoContent
        toolName="PDF to PNG Converter"
        category="PDF Tools"
        description="Precision PDF-to-raster extraction engine producing crystal-clear, lossless PNG images without compression artifacts or data leakage."
        inputFormats={["PDF (Single & Multi-Page)"]}
        outputFormats={["PNG (Lossless Single Page)", "ZIP (All PNG Pages)"]}
        maxFileSize="150 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your PDF file into the upload zone or select from your device storage.",
          },
          {
            step: "Step 2",
            instruction: "Choose your rendering resolution multiplier (1x standard, 2x Retina, or 3x 300 DPI).",
          },
          {
            step: "Step 3",
            instruction: "Download individual PNG pages or download all pages consolidated into a convenient ZIP archive.",
          },
        ]}
        features={[
          "Lossless PNG pixel encoding eliminates compression artifacts around fine text and diagrams",
          "Retina (150 DPI) and Ultra HD (300 DPI) rendering options for publication-quality output",
          "Complete local browser execution ensures sensitive contracts remain strictly confidential",
          "Automated ZIP bundling for effortless multi-page document archiving",
        ]}
        specifications={[
          { label: "Rendering Architecture", value: "HTML5 Canvas & pdfjs-dist Core" },
          { label: "Color Depth", value: "32-bit RGBA Lossless" },
          { label: "Resolution Scaling", value: "1x (72 DPI), 2x (150 DPI), 3x (300 DPI)" },
          { label: "Data Transmission", value: "Zero Uploads (100% In-Browser)" },
          { label: "Pricing & Limits", value: "Completely Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Architectural & CAD Blueprints",
            desc: "Convert vector PDF schematics, floor plans, and technical CAD drawings into crisp PNGs without pixel blurring or compression blur.",
          },
          {
            title: "Graphic Design Asset Extraction",
            desc: "Pull high-resolution design mocks and UI wireframes out of PDF pitch decks into lossless image layers.",
          },
          {
            title: "Scientific & Financial Charts",
            desc: "Preserve fine gridlines, data points, and typography in financial reports or scientific journals when posting online.",
          },
          {
            title: "Digital Signatures & Certificates",
            desc: "Save completion diplomas, certificates, and signed legal pages as permanent lossless PNG records.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "File size of PNG is larger than JPG",
            solution: "Because PNG is lossless, multi-color scanned photos will produce larger files than JPG. For photographic PDFs, consider our PDF to JPG converter.",
          },
          {
            title: "ZIP download hangs on huge PDFs",
            solution: "If rendering 100+ pages, wait until the progress indicator finishes all pages before clicking 'Download ZIP'.",
          },
          {
            title: "Font looks slightly different from native reader",
            solution: "SnapImg bundles standard Adobe fonts and CMaps to render embedded typefaces accurately across modern browsers.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", desc: "Convert PDF pages to compact JPG images" },
          { name: "Merge PDF", href: "/pdf-tools/merge-pdf", desc: "Combine multiple PDF documents into one" },
          { name: "Split PDF", href: "/pdf-tools/split-pdf", desc: "Extract specific page ranges from a PDF" },
          { name: "Compress Images", href: "/compressimages", desc: "Reduce PNG file sizes while preserving transparency" },
        ]}
      />
    </div>
  );
}
