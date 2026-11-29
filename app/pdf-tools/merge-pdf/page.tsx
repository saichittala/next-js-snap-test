import type { Metadata } from "next";
import MergePdfClient from "./MergePdfClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Merge PDF Online — Combine Multiple PDF Documents Free | SnapImg",
  description:
    "Merge and combine PDF documents online for free. Rearrange pages and join multiple PDFs into one unified file with zero server uploads and 100% privacy.",
  alternates: {
    canonical: "https://snapimg.site/pdf-tools/merge-pdf",
  },
  keywords: [
    "merge pdf",
    "combine pdf online",
    "merge pdf files",
    "join pdf",
    "free pdf merger",
    "combine multiple pdfs",
    "merge pdf without upload",
    "pdf joiner"
  ],
  openGraph: {
    title: "Merge PDF Online — Combine Multiple PDF Documents Free | SnapImg",
    description: "Combine multiple PDF documents into one single file online. Free, fast, private, and client-side.",
    url: "https://snapimg.site/pdf-tools/merge-pdf",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Merge PDF",
  operatingSystem: "All",
  applicationCategory: "BusinessApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser PDF combiner joining multiple documents into one without server uploads.",
};

const FAQ_ITEMS = [
  {
    q: "How many PDF files can I merge at once?",
    a: "You can merge as many documents as your device memory can accommodate—typically 20 to 50+ files at once. There is no artificial limit imposed by SnapImg.",
  },
  {
    q: "Can I reorder documents before merging?",
    a: "Yes. Use the up and down arrow controls to adjust the sequential order of your uploaded documents before hitting the Merge button.",
  },
  {
    q: "Are my confidential contracts or financial PDFs uploaded to a cloud server?",
    a: "No. SnapImg utilizes client-side WebAssembly and pdf-lib technology to merge PDF binary streams directly inside your local web browser. Your files never touch our servers.",
  },
  {
    q: "Will the merge process preserve bookmarks, hyperlinks, and vector text quality?",
    a: "Yes. Unlike low-cost tools that rasterize PDF pages into images, SnapImg preserves all vector text streams, fonts, embedded images, and document fidelity intact.",
  },
];

export default function MergePdfPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Merge PDF Documents Online</h1>
        <p className="tool-hero-desc">
          Combine multiple PDF files into a single, organized document. Reorder files with one click, retain pristine vector clarity, and keep your data completely private.
        </p>
      </div>

      <MergePdfClient />

      <ToolSeoContent
        toolName="Merge PDF"
        category="PDF Tools"
        description="High-performance client-side PDF document combiner that merges arbitrary numbers of PDF streams into one polished document without data transmission."
        inputFormats={["PDF (Standard & Multi-Page)"]}
        outputFormats={["PDF (Unified File)"]}
        maxFileSize="200 MB combined"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Upload two or more PDF documents by dropping them into the merger zone.",
          },
          {
            step: "Step 2",
            instruction: "Rearrange the sequence using the intuitive up and down arrows until your pages are in proper order.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Merge Documents' and download your combined PDF instantly.",
          },
        ]}
        features={[
          "Preserves original vector text, embedded typography, and crisp image resolutions",
          "Reorder files effortlessly before final document compilation",
          "Zero file uploads — instant local processing guaranteed for confidential documents",
          "No watermarks, no account registration, and no daily usage throttling",
        ]}
        specifications={[
          { label: "Core Engine", value: "pdf-lib Binary Stream Assembly" },
          { label: "Document Limit", value: "Unlimited Files (Browser RAM permitting)" },
          { label: "Data Security", value: "Zero-Knowledge In-Browser Execution" },
          { label: "Font Retention", value: "100% Vector & Typeface Preservation" },
          { label: "Compatibility", value: "Adobe Acrobat, PDF/A, Preview, Chrome" },
        ]}
        useCases={[
          {
            title: "Legal & Contract Assembly",
            desc: "Combine signature addendums, main contract agreements, and exhibits into one unified legal packet ready for dispatch.",
          },
          {
            title: "Job Applications & Resumes",
            desc: "Join your resume, cover letter, recommendation letters, and portfolio into a single comprehensive PDF submission.",
          },
          {
            title: "Accounting & Tax Audits",
            desc: "Merge months of bank statements, tax invoices, and scanned receipts into a single organized tax year record.",
          },
          {
            title: "Academic & Research Reports",
            desc: "Stitch together separate research chapters, appendices, and bibliographies into a unified dissertation document.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Password-protected PDFs cannot be merged",
            solution: "Ensure you unlock or remove owner passwords from protected PDFs before uploading them for combination.",
          },
          {
            title: "Merged file is too large for email attachment",
            solution: "After merging, pass your combined document through our PDF Compressor tool to optimize file size without losing readability.",
          },
          {
            title: "Browser tab reloads during massive merges",
            solution: "For merging 50+ scanned documents, combine them in batches of 10–15 to prevent exceeding your mobile device RAM capacity.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Split PDF", href: "/pdf-tools/split-pdf", desc: "Extract specific pages or break a PDF into separate files" },
          { name: "PDF Editor", href: "/pdf-editor", desc: "Edit text, annotate, and digitally sign documents" },
          { name: "Image to PDF", href: "/convertpdf", desc: "Convert multiple JPG and PNG photos into a PDF" },
          { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", desc: "Extract PDF pages as high-resolution images" },
        ]}
      />
    </div>
  );
}
