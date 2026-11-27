import type { Metadata } from "next";
import ConvertJpgClient from "./ConvertJpgClient";

export const metadata: Metadata = {
  title: "Convert to JPG - Free Online Image Converter | SnapIMG",
  description:
    "Convert PNG, WebP, GIF, and SVG images to JPG online for free. Fast, high-quality batch JPG conversion right in your browser.",
  alternates: {
    canonical: "https://snapimg.site/convertjpg",
  },
  keywords: [
    "convert to JPG",
    "JPG converter",
    "online JPG converter",
    "free JPG converter",
    "convert PNG to JPG",
    "convert WebP to JPG",
    "convert GIF to JPG",
    "best JPG converter online"
  ],
  openGraph: {
    title: "Convert to JPG - Free Online Image Converter | SnapIMG",
    description: "Convert PNG, WebP, GIF, and SVG images to JPG online for free with SnapIMG.",
    url: "https://snapimg.site/convertjpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Convert Images to JPG Format",
  description: "Learn how to convert images to JPG format using SnapIMG.",
  step: [
    {
      "@type": "HowToStep",
      name: "Upload Image",
      text: "Select or drag and drop your PNG, WebP, GIF, or SVG images.",
    },
    {
      "@type": "HowToStep",
      name: "Automatic Conversion",
      text: "SnapIMG converts images to high-quality JPG automatically.",
    },
    {
      "@type": "HowToStep",
      name: "Download JPG",
      text: "Download individual JPG files or all in a single ZIP file.",
    }
  ]
};

export default function ConvertJpgPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ConvertJpgClient />
    </>
  );
}
