import type { Metadata } from "next";
import PdfToJsonClient from "./PdfToJsonClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free PDF to JSON Converter — Extract Structured Text & Metadata | SnapImg",
  description:
    "Convert PDF documents to structured JSON online for free. Extract per-page text, reading-order lines, coordinates, fonts, and PDF metadata 100% client-side with zero uploads.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/pdf-to-json",
  },
  keywords: [
    "pdf to json",
    "convert pdf to json",
    "pdf to json converter",
    "extract pdf text to json",
    "pdf parser online",
    "pdf metadata to json",
    "pdf coordinates json",
    "free pdf to json",
  ],
  openGraph: {
    title: "Free PDF to JSON Converter — Extract Structured Text & Metadata | SnapImg",
    description:
      "Parse PDF pages, reading-order lines, coordinates, fonts, and metadata into clean JSON directly in your browser.",
    url: "https://snapimg.site/pdf-tools/pdf-to-json",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg PDF to JSON Converter",
  operatingSystem: "All",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free in-browser PDF to JSON converter extracting page text, lines, coordinates, font styles, and document metadata.",
};

const FAQ_ITEMS = [
  {
    q: "How does the PDF to JSON converter structure extracted data?",
    a: "You can choose between three output schemas: Structured (document summary, metadata, page dimensions, word counts, full text, and reading-order lines), Text Only (minimal per-page text and lines for LLM/RAG pipelines), and Detailed (every text item with X/Y coordinates, width, height, and font styles).",
  },
  {
    q: "Are my confidential PDFs uploaded to a server?",
    a: "No. All PDF parsing and JSON serialization happen 100% locally in your browser using WebAssembly and Web Workers. Your documents never leave your device.",
  },
  {
    q: "Can I switch between pretty-printed and minified JSON without re-uploading?",
    a: "Yes. Once a PDF is parsed, switching between Structured, Text Only, and Detailed schemas or changing indentation (2 spaces, 4 spaces, or minified) updates the JSON output instantaneously in memory.",
  },
  {
    q: "Does this work on scanned image-only PDFs?",
    a: "This converter extracts embedded vector text, text objects, and PDF metadata directly from text-based PDFs. Scanned PDFs without an embedded OCR text layer will show empty text arrays unless OCR has been applied first.",
  },
];

export default function PdfToJsonPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free PDF to JSON Converter</h1>
        <p className="tool-hero-desc">
          Extract PDF text, reading-order lines, coordinates, font metadata, and document properties into clean, ready-to-use JSON in your browser.
        </p>
      </div>

      <PdfToJsonClient />

      <ToolSeoContent
        toolName="PDF to JSON Converter"
        category="PDF Tools"
        description="Client-side PDF parsing engine converting multi-page PDF documents into structured JSON payloads with configurable schemas, formatting, and zero server uploads."
        inputFormats={["PDF (Single & Multi-Page Text PDFs)"]}
        outputFormats={["Structured JSON (.json)", "Minified / Pretty JSON"]}
        maxFileSize="150 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your PDF document into the upload zone or click to browse from your device.",
          },
          {
            step: "Step 2",
            instruction: "Choose your JSON schema (Structured, Text Only, or Detailed) and indentation style.",
          },
          {
            step: "Step 3",
            instruction: "Inspect the generated JSON output, copy it to your clipboard, or download the .json file.",
          },
        ]}
        features={[
          "Reading-order line reconstruction clustering text fragments accurately by X/Y coordinates",
          "Three JSON output schemas: Structured summary, Text Only for AI/RAG, and Detailed with font & position data",
          "Extracts PDF metadata including title, author, creator, producer, and timestamps",
          "100% client-side browser parsing ensuring confidential contracts and reports never leave your device",
        ]}
        specifications={[
          { label: "Parsing Engine", value: "pdfjs-dist WebAssembly Text & Metadata Parser" },
          { label: "Schema Modes", value: "Structured, Text Only (Compact), Detailed (Coordinates + Fonts)" },
          { label: "JSON Formatting", value: "2-Space Pretty, 4-Space Pretty, or Minified Single-Line" },
          { label: "Privacy Architecture", value: "100% Local Browser Execution (Zero Uploads)" },
          { label: "Export Options", value: "One-Click Clipboard Copy & .json File Download" },
        ]}
        useCases={[
          {
            title: "AI, RAG & LLM Data Ingestion",
            desc: "Convert technical manuals, research papers, and documentation PDFs into clean per-page JSON chunks for embeddings and prompt pipelines.",
          },
          {
            title: "Invoice & Report Parsing",
            desc: "Use Detailed mode with X/Y coordinates to inspect exact text bounding positions when building automated document parsers.",
          },
          {
            title: "API & Database Seeding",
            desc: "Transform static PDF catalogs, price sheets, and schedules into structured JSON arrays ready for REST APIs or MongoDB/PostgreSQL.",
          },
          {
            title: "PDF Metadata Auditing",
            desc: "Quickly inspect embedded author, software producer, creation dates, and page dimensions across documents.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Extracted text arrays are empty",
            solution: "The PDF likely contains flat scanned images without an embedded text layer. Text extraction requires selectable vector text in the PDF.",
          },
          {
            title: "JSON output is very large on big PDFs",
            solution: "Switch from 'Detailed' to 'Text Only' mode and select 'Minified' indentation to significantly reduce the output size.",
          },
          {
            title: "PDF fails to parse with an error",
            solution: "Check that the PDF is not password-encrypted. Remove password protection before converting.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "JSON Formatter", href: "/developer-tools/json-formatter", desc: "Beautify, minify, and validate JSON payloads" },
          { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", desc: "Render PDF pages as high-resolution JPG images" },
          { name: "PDF to PNG", href: "/pdf-tools/pdf-to-png", desc: "Extract PDF pages into lossless PNG assets" },
          { name: "Split PDF", href: "/pdf-tools/split-pdf", desc: "Extract specific page ranges from a PDF" },
        ]}
      />
    </div>
  );
}
