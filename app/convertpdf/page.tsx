import type { Metadata } from "next";
import ConvertPdfClient from "./ConvertPdfClient";

export const metadata: Metadata = {
  title: "Convert to PDF - Free Online Image to PDF Converter | SnapIMG",
  description:
    "Convert images to PDF format online for free. Drag and drop your JPG, PNG, or WebP files and download high-quality PDF files instantly.",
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
    "merge images into PDF"
  ],
  openGraph: {
    title: "Convert to PDF - Free Online Image to PDF Converter | SnapIMG",
    description: "Convert images to PDF format online for free with SnapIMG.",
    url: "https://snapimg.site/convertpdf",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Convert Images to PDF Format",
  description: "Learn how to convert images to PDF format using SnapIMG.",
  step: [
    {
      "@type": "HowToStep",
      text: "Upload your image in JPG, PNG, or WebP format.",
    },
    {
      "@type": "HowToStep",
      text: "Choose whether to merge all images into one PDF or generate separate files.",
    },
    {
      "@type": "HowToStep",
      text: "Click 'Convert to PDF' and download your converted PDF instantly.",
    },
  ],
};

export default function ConvertPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ConvertPdfClient />
    </>
  );
}
