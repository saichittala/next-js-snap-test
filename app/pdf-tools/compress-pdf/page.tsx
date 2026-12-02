import type { Metadata } from "next";
import CompressPdfClient from "./CompressPdfClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Compress PDF Online — Reduce PDF File Size Privately | SnapImg",
  description:
    "Compress PDF files online for free without losing readability. Shrink large PDF documents to fit email and portal size limits directly in your browser with zero uploads.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/compress-pdf",
  },
  keywords: [
    "compress pdf",
    "reduce pdf size",
    "pdf compressor online",
    "shrink pdf file size",
    "free pdf compressor",
    "compress pdf under 1mb",
    "compress pdf in browser",
  ],
  openGraph: {
    title: "Free Compress PDF Online — Reduce PDF File Size Privately | SnapImg",
    description:
      "Shrink PDF file sizes up to 80% directly in your browser with lossless or image-optimized compression.",
    url: "https://snapimg.site/pdf-tools/compress-pdf",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg PDF Compressor",
  operatingSystem: "All",
  applicationCategory: "UtilitiesApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free client-side PDF compressor supporting lossless stream optimization and balanced/strong page compression.",
};

const FAQ_ITEMS = [
  {
    q: "How does SnapImg compress PDF files without uploading them?",
    a: "Everything runs inside your local browser using WebAssembly (pdf-lib and pdfjs-dist). Your confidential contracts, tax returns, and ID scans never leave your device.",
  },
  {
    q: "What is the difference between Lossless, Balanced, and Strong PDF compression?",
    a: "Lossless mode re-packs internal PDF object streams while keeping selectable vector text intact. Balanced and Strong modes re-encode heavy scanned pages at optimized DPI and JPEG quality to cut large documents by 60%–85%.",
  },
  {
    q: "Can I shrink a PDF under 1MB or 500KB for portal uploads?",
    a: "Yes. Choose Balanced or Strong mode and tune the Page Image Quality slider until the compressed size meets your portal's upload requirement.",
  },
];

export default function CompressPdfPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Online PDF Compressor</h1>
        <p className="tool-hero-desc">
          Reduce PDF file sizes for email attachments, web uploads, and strict portal limits. 100% private in-browser compression with zero watermarks.
        </p>
      </div>

      <CompressPdfClient />

      <ToolSeoContent
        toolName="PDF Compressor"
        category="PDF Tools"
        description="Private browser-based PDF size reducer offering lossless stream repacking as well as balanced and strong scan optimization."
        inputFormats={["PDF (Single & Multi-Page)"]}
        outputFormats={["Optimized PDF"]}
        maxFileSize="150 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop your PDF document into the compression dropzone above.",
          },
          {
            step: "Step 2",
            instruction: "Select Lossless, Balanced, or Strong compression and adjust quality if needed.",
          },
          {
            step: "Step 3",
            instruction: "Click Compress PDF to inspect byte savings and download your optimized PDF immediately.",
          },
        ]}
        features={[
          {
            title: "3 Compression Modes",
            description: "Switch between Lossless stream packing, Balanced web delivery, and Strong portal reduction.",
          },
          {
            title: "Instant Size Savings Readout",
            description: "Compare original vs. compressed size and percentage saved before downloading.",
          },
          {
            title: "Zero Server Uploads",
            description: "Confidential legal, financial, and academic PDFs stay strictly on your device.",
          },
        ]}
        useCases={[
          {
            title: "Government, Visa & Exam Portals",
            description: "Shrink scanned documents and forms to fit strict KB/MB upload caps.",
          },
          {
            title: "Email & Slack Attachments",
            description: "Reduce 25MB+ slide decks and brochures so they send cleanly without bouncing.",
          },
          {
            title: "Web Publishing & Archiving",
            description: "Serve faster downloadable brochures and catalogs to mobile visitors.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "Merge PDF Documents",
            description: "Combine multiple PDFs into one ordered file before compressing.",
            href: "/pdf-tools/merge-pdf",
          },
          {
            name: "Split PDF Pages",
            description: "Extract only the pages you need from a large PDF.",
            href: "/pdf-tools/split-pdf",
          },
          {
            name: "PDF Editor & Signer",
            description: "Edit text, annotate, redact, and sign PDF documents in your browser.",
            href: "/pdf-editor",
          },
        ]}
      />
    </div>
  );
}
