import type { Metadata } from "next";
import PdfToImageClient from "../PdfToImageClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free PDF to JPG Converter — High-Resolution Page Extraction | SnapImg",
  description:
    "Convert PDF pages to high-quality JPG images online for free. Extract individual pages or entire documents as crisp JPEGs with zero server uploads and 100% privacy.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/pdf-to-jpg",
  },
  keywords: [
    "pdf to jpg",
    "convert pdf to jpg",
    "pdf to jpeg",
    "extract pdf to jpg",
    "free pdf to image",
    "pdf to jpg high quality",
    "pdf pages to images",
    "save pdf as jpg"
  ],
  openGraph: {
    title: "Free PDF to JPG Converter — High-Resolution Page Extraction | SnapImg",
    description: "Convert PDF pages into high-resolution JPG images. Client-side, free, and private.",
    url: "https://snapimg.site/pdf-tools/pdf-to-jpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg PDF to JPG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free client-side PDF to JPG converter rendering pages at up to 300 DPI directly in the browser.",
};

const FAQ_ITEMS = [
  {
    q: "How does SnapImg ensure high resolution when converting PDF to JPG?",
    a: "SnapImg renders vector PDF glyphs and images at selectable density multipliers (1x Standard, 2x Retina 150 DPI, and 3x Ultra HD 300 DPI), guaranteeing sharp text and crisp graphics for print or web presentation.",
  },
  {
    q: "Can I download all converted pages at once?",
    a: "Yes. Once rendering completes, a 'Download All Pages as ZIP' button allows you to download an organized archive containing every single page as a numbered JPG image.",
  },
  {
    q: "Are my sensitive PDF contracts uploaded to your servers?",
    a: "No. The entire rendering pipeline executes inside your web browser using HTML5 Canvas and WebAssembly. Your documents are never uploaded, analyzed, or stored on any server.",
  },
  {
    q: "Does this tool work on scanned PDF documents?",
    a: "Yes. Scanned PDF documents, text-based PDFs, digital portfolios, and vector drawings are all fully rendered into JPG images.",
  },
];

export default function PdfToJpgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free PDF to JPG Converter</h1>
        <p className="tool-hero-desc">
          Extract PDF pages into high-definition JPG images. Choose standard or 300 DPI resolution, download single pages or the entire batch in a zip file.
        </p>
      </div>

      <PdfToImageClient defaultFormat="jpg" />

      <ToolSeoContent
        toolName="PDF to JPG Converter"
        category="PDF Tools"
        description="High-precision PDF page rasterization engine converting vector documents into optimized, high-fidelity JPEG images with client-side privacy."
        inputFormats={["PDF (Single & Multi-Page)"]}
        outputFormats={["JPG / JPEG (Single Page)", "ZIP (All Pages)"]}
        maxFileSize="150 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your PDF document or select it from your device.",
          },
          {
            step: "Step 2",
            instruction: "Select your desired resolution (1x standard, 2x Retina, or 3x Ultra HD 300 DPI).",
          },
          {
            step: "Step 3",
            instruction: "Download individual JPG page previews or click 'Download All Pages as ZIP'.",
          },
        ]}
        features={[
          "Up to 300 DPI rendering quality for razor-sharp typography and diagram extraction",
          "One-click batch packaging into a compressed ZIP archive for multi-page documents",
          "100% in-browser processing with zero server uploads and total confidentiality",
          "Individual page previews allowing targeted single-page downloads",
        ]}
        specifications={[
          { label: "Rasterization Engine", value: "pdfjs-dist WebAssembly Pipeline" },
          { label: "Resolution Densities", value: "72 DPI (1x), 150 DPI (2x), 300 DPI (3x)" },
          { label: "Output Color Space", value: "sRGB 24-bit TrueColor" },
          { label: "Privacy Protection", value: "Zero Cloud Storage or Transmission" },
          { label: "Usage Limits", value: "100% Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Social Media & Marketing",
            desc: "Convert PDF flyers, brochures, and announcements into high-res JPG images for posting directly to Instagram, LinkedIn, and Facebook.",
          },
          {
            title: "Presentations & Slides",
            desc: "Extract specific PDF infographic pages to insert into PowerPoint, Keynote, or Google Slides decks as static images.",
          },
          {
            title: "Website Hero Banners",
            desc: "Turn creative PDF design proofs into compact JPG banners optimized for rapid web delivery.",
          },
          {
            title: "Mobile Sharing & Chat",
            desc: "Send single-page document previews through WhatsApp, Slack, or iMessage without requiring recipients to open external PDF reader apps.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Text appears blurry on high-res monitors",
            solution: "Switch the quality setting to '3x (Ultra HD 300 DPI)' before rendering to double the pixel density of the output.",
          },
          {
            title: "PDF fails to render with error message",
            solution: "Verify that your PDF is not encrypted with an open password. If protected, enter the password in your PDF viewer and print to an unencrypted PDF before uploading.",
          },
          {
            title: "Browser memory warning on 200+ page PDFs",
            solution: "For book-length PDFs, consider using our 'Split PDF' tool first to extract specific chapters before converting to JPG.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "PDF to PNG", href: "/pdf-tools/pdf-to-png", desc: "Extract PDF pages as lossless PNGs with transparency" },
          { name: "Merge PDF", href: "/pdf-tools/merge-pdf", desc: "Combine multiple PDF files into one unified document" },
          { name: "Image to PDF", href: "/convertpdf", desc: "Convert JPG and PNG photos into a clean PDF document" },
          { name: "Compress Images", href: "/compressimages", desc: "Shrink converted JPG files by up to 80%" },
        ]}
      />
    </div>
  );
}
