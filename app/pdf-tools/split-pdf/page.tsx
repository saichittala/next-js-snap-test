import type { Metadata } from "next";
import SplitPdfClient from "./SplitPdfClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Split PDF Online — Extract PDF Pages Free | SnapImg",
  description:
    "Split PDF files online for free. Extract specific page ranges or separate all pages into individual PDFs without server uploads and with 100% data security.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/split-pdf",
  },
  keywords: [
    "split pdf",
    "extract pdf pages",
    "split pdf online",
    "separate pdf pages",
    "free pdf splitter",
    "cut pdf",
    "extract pages from pdf",
    "split pdf into multiple files"
  ],
  openGraph: {
    title: "Split PDF Online — Extract PDF Pages Free | SnapImg",
    description: "Extract specific pages or separate all pages from your PDF online. Free, secure, client-side processing.",
    url: "https://snapimg.site/pdf-tools/split-pdf",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Split PDF",
  operatingSystem: "All",
  applicationCategory: "BusinessApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free client-side PDF splitter to extract page ranges or unpack full documents into individual PDFs.",
};

const FAQ_ITEMS = [
  {
    q: "How do I specify which pages to extract?",
    a: "You can specify individual pages separated by commas (e.g., 1, 3, 5) or page ranges with hyphens (e.g., 1-5, 8-12). Our engine will extract exactly those pages and assemble them into a new PDF.",
  },
  {
    q: "Can I extract every single page into its own PDF?",
    a: "Yes. Select the 'Separate All Pages into ZIP' option. SnapImg will split each page into a standalone PDF document and package them into a single convenient zip file.",
  },
  {
    q: "Is the visual formatting and text quality affected when splitting?",
    a: "Not at all. SnapImg uses lossless vector stream extraction. Text remains searchable and selectable vector fonts, and high-resolution images retain their original fidelity.",
  },
  {
    q: "Are my documents uploaded to a cloud server?",
    a: "No. The entire extraction and splitting computation is handled directly inside your local web browser. Your private documents are never transmitted or stored.",
  },
];

export default function SplitPdfPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Split PDF Documents Online</h1>
        <p className="tool-hero-desc">
          Extract specific pages or break a multi-page document into individual files. Fast, secure, and completed entirely within your browser.
        </p>
      </div>

      <SplitPdfClient />

      <ToolSeoContent
        toolName="Split PDF"
        category="PDF Tools"
        description="Browser-powered PDF page extraction utility capable of isolating specific page ranges or dividing documents into independent single-page files with zero cloud dependencies."
        inputFormats={["PDF (Multi-Page Documents)"]}
        outputFormats={["PDF (Extracted Selection)", "ZIP (Individual Page PDFs)"]}
        maxFileSize="150 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your multi-page PDF document into the extraction zone.",
          },
          {
            step: "Step 2",
            instruction: "Choose between extracting a custom page range (e.g. 1-4, 7) or separating all pages into individual files.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Extract Pages' to compile your new document locally and download immediately.",
          },
        ]}
        features={[
          "Custom page range extraction supporting interval syntax (e.g., 1-5, 7, 10-14)",
          "Bulk extraction mode generating individual PDFs packaged into a clean ZIP archive",
          "Retains original typography, hyperlinks, annotations, and vector graphics",
          "100% private client-side execution with zero external server storage",
        ]}
        specifications={[
          { label: "Extraction Engine", value: "pdf-lib Binary Slicing & JSZip" },
          { label: "Supported Modes", value: "Custom Range & Full Separation" },
          { label: "Vector Integrity", value: "100% Lossless Stream Preservation" },
          { label: "Security Standard", value: "Local Browser Sandbox Only" },
          { label: "Usage Limits", value: "Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Isolating Invoice Pages",
            desc: "Extract only the summary invoice page from a 40-page billing statement to forward directly to accounts payable.",
          },
          {
            title: "Legal Contract Portions",
            desc: "Carve out specific agreement clauses or signature exhibits to share with third-party advisors without disclosing entire documents.",
          },
          {
            title: "Study Material Excerpts",
            desc: "Extract specific textbook chapters or lecture note sections to read conveniently on mobile devices.",
          },
          {
            title: "Archiving & Document Indexing",
            desc: "Break down multi-customer batch scan PDFs into discrete single-page customer records for filing.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Invalid page range error",
            solution: "Ensure your requested page numbers do not exceed the total page count displayed in the document details card.",
          },
          {
            title: "Encrypted or password-locked file",
            solution: "If your PDF requires a password to open, unlock it in Adobe Acrobat or your PDF viewer first before splitting.",
          },
          {
            title: "ZIP download does not open",
            solution: "Ensure your operating system has a standard archive manager installed (macOS Archive Utility, Windows File Explorer, or 7-Zip).",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Merge PDF", href: "/pdf-tools/merge-pdf", desc: "Combine multiple PDF files into one unified document" },
          { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", desc: "Convert PDF pages into high-res JPG images" },
          { name: "PDF Editor", href: "/pdf-editor", desc: "Edit text, annotate, and digitally sign documents" },
          { name: "Compress PDF", href: "/pdf-tools", desc: "Reduce PDF file sizes for easy email dispatch" },
        ]}
      />
    </div>
  );
}
