import type { Metadata } from "next";
import RotatePdfClient from "./RotatePdfClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Rotate PDF Online Free — Rotate & Save PDF Pages Permanently | SnapImg",
  description:
    "Rotate PDF pages 90° left, 90° right, or 180° online for free. Fix upside-down scanned PDFs individually or all at once with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/rotate-pdf",
  },
  keywords: [
    "rotate pdf",
    "rotate pdf online",
    "rotate pdf pages",
    "turn pdf sideways",
    "save rotated pdf free",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Rotate PDF",
  operatingSystem: "All",
  applicationCategory: "BusinessApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free client-side PDF page rotation tool preserving vector text and formatting.",
};

export default function RotatePdfPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Rotate PDF Pages Online</h1>
        <p className="tool-hero-desc">
          Permanently rotate individual PDF pages or entire documents by 90° or 180° in your browser. Zero uploads, zero watermarks, and 100% vector quality preserved.
        </p>
      </div>

      <RotatePdfClient />

      <ToolSeoContent
        toolName="Rotate PDF"
        category="PDF Tools"
        description="Lossless client-side PDF rotation powered by pdf-lib that updates page rotation metadata without re-compressing text or images."
        inputFormats={["PDF (Single & Multi-Page)"]}
        outputFormats={["PDF (Rotated & Saved)"]}
        maxFileSize="200 MB per file"
        howToSteps={[
          { step: "Step 1", instruction: "Drop your PDF document into the dropzone." },
          { step: "Step 2", instruction: "Rotate individual pages or use the 'All +90° / -90° / 180°' buttons." },
          { step: "Step 3", instruction: "Click 'Download Rotated PDF' to save the permanently updated document." },
        ]}
        features={[
          { title: "Per-Page or Bulk Rotation", description: "Rotate single upside-down pages or the entire document in one click." },
          { title: "Lossless Vector Output", description: "Updates PDF page rotation metadata without re-compressing text or images." },
          { title: "100% Private", description: "Confidential contracts and scans never leave your browser." },
        ]}
        useCases={[
          { title: "Fixing Scanned Documents", description: "Correct sideways or upside-down scanner pages permanently." },
          { title: "Landscape Reports", description: "Align mixed portrait and landscape PDF pages for clean reading." },
        ]}
        relatedTools={[
          { name: "Merge PDF", href: "/pdf-tools/merge-pdf", description: "Combine multiple PDF documents into one." },
          { name: "Split PDF", href: "/pdf-tools/split-pdf", description: "Extract specific pages from a PDF." },
        ]}
        faqItems={[
          {
            q: "Does rotating a PDF reduce text or image quality?",
            a: "No. SnapImg updates the native PDF page rotation matrix via pdf-lib without rasterizing or re-encoding your document.",
          },
          {
            q: "Are my confidential PDFs uploaded to a server?",
            a: "Never. All PDF reading, rotation, and saving happen locally inside your browser.",
          },
        ]}
      />
    </div>
  );
}
