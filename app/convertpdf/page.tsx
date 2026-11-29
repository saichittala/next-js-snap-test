import type { Metadata } from "next";
import ConvertPdfClient from "./ConvertPdfClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Convert Image to PDF — Free Online JPG & PNG to PDF Converter | SnapIMG",
  description:
    "Convert JPG, PNG, and WebP images to high-quality PDF documents online for free. Combine multiple photos into a single multi-page PDF or convert individually with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/convertpdf",
  },
  keywords: [
    "convert to PDF",
    "image to PDF converter",
    "free PDF converter",
    "online PDF converter",
    "convert JPG to PDF",
    "convert PNG to PDF",
    "convert WebP to PDF",
    "best PDF converter online",
    "merge images into PDF",
    "photos to pdf"
  ],
  openGraph: {
    title: "Convert Image to PDF — Free Online JPG & PNG to PDF Converter | SnapIMG",
    description: "Convert images to PDF format online for free with SnapIMG. Combine photos into a multi-page PDF with 100% private in-browser processing.",
    url: "https://snapimg.site/convertpdf",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image to PDF Converter",
  operatingSystem: "All",
  applicationCategory: "BusinessApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser tool to convert photos and graphics into unified multi-page PDF documents without uploads.",
};

const FAQ_ITEMS = [
  {
    q: "Can I combine multiple images into a single multi-page PDF?",
    a: "Yes. SnapImg allows you to combine dozens of JPG, PNG, or WebP images into one organized, multi-page PDF document. You can also reorder pages before compiling.",
  },
  {
    q: "Is there any loss of image quality when creating the PDF?",
    a: "No. SnapImg embeds your original image bytes directly into the PDF container without re-compressing them, ensuring 100% of the original photo resolution is preserved.",
  },
  {
    q: "Are my personal documents or receipts sent to a server?",
    a: "No. The entire PDF compilation is performed locally inside your web browser using jsPDF and pdf-lib. Your confidential receipts and identity documents never leave your computer.",
  },
  {
    q: "What page sizes and orientations are supported?",
    a: "SnapImg supports standard Letter, A4, and auto-fit dimensions in both portrait and landscape orientations.",
  },
];

export default function ConvertPdfPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert Images to PDF Online</h1>
        <p className="tool-hero-desc">
          Transform JPG, PNG, and WebP pictures into clean, multi-page PDF documents. Fast, secure, and completed entirely within your browser.
        </p>
      </div>

      <ConvertPdfClient />

      <ToolSeoContent
        toolName="Image to PDF Converter"
        category="PDF Tools"
        description="Browser-native digital document compiler packaging individual raster photos or collections into standard, multi-page PDF documents with zero cloud exposure."
        inputFormats={["JPG", "JPEG", "PNG", "WebP", "BMP"]}
        outputFormats={["PDF (Single Document or Multi-Page)"]}
        maxFileSize="150 MB total"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your photos, scanned receipts, or graphics into the document dropzone.",
          },
          {
            step: "Step 2",
            instruction: "Rearrange the sequence of your photos to set the desired PDF page order.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to PDF' to compile locally and download your finished document.",
          },
        ]}
        features={[
          "Merges multiple photos into one unified, publication-ready PDF document",
          "Retains original image pixel resolution without lossy re-encoding",
          "Automated page sizing options including standard A4, US Letter, and Auto-Fit",
          "100% local browser execution ensuring banking receipts and IDs stay strictly private",
        ]}
        specifications={[
          { label: "Document Standard", value: "PDF 1.7 / ISO 32000-1" },
          { label: "Supported Orientations", value: "Portrait & Landscape Auto-Detection" },
          { label: "Compilation Engine", value: "jsPDF & pdf-lib In-Browser Core" },
          { label: "Privacy Rating", value: "100% Local (Zero Server Transmission)" },
          { label: "Pricing", value: "Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Expense Reports & Tax Invoices",
            desc: "Combine multiple mobile photo snapshots of receipts into a single organized PDF document for corporate expense reimbursement.",
          },
          {
            title: "Identity & Verification Documents",
            desc: "Combine front and back photos of your driver's license or passport into one clean PDF for secure identity verification portals.",
          },
          {
            title: "Design Portfolios & Photography Books",
            desc: "Package digital illustrations, photo albums, or graphic mockups into an easy-to-share PDF pitch deck.",
          },
          {
            title: "Student Assignment Submissions",
            desc: "Convert multiple handwritten homework photos into a single PDF document required by university learning portals.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Pages appear in the wrong order",
            solution: "Before clicking 'Convert to PDF', reorder the thumbnails in the file list to match your intended page sequence.",
          },
          {
            title: "Resulting PDF file size is very large",
            solution: "If your source photos were 48-megapixel camera shots, use our 'Compress Images' tool first to reduce image weight before compiling into PDF.",
          },
          {
            title: "Images are rotated sideways",
            solution: "Mobile camera photos sometimes have EXIF orientation tags. Make sure images are correctly oriented before uploading or rotate them in your photos app.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Merge PDF", href: "/pdf-tools/merge-pdf", desc: "Combine multiple PDF documents into one" },
          { name: "Split PDF", href: "/pdf-tools/split-pdf", desc: "Extract pages from a PDF document" },
          { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", desc: "Extract PDF pages into JPG images" },
          { name: "PDF Editor", href: "/pdf-editor", desc: "Edit text, annotate, and digitally sign documents" },
        ]}
      />
    </div>
  );
}
