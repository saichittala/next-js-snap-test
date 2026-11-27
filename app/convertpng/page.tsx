import type { Metadata } from "next";
import ConvertPngClient from "./ConvertPngClient";

export const metadata: Metadata = {
  title: "Convert to PNG - Free Online Image Converter | SnapIMG",
  description:
    "Convert images to PNG format online for free. Drag and drop your JPG, WebP, or GIF files and download high-quality PNG images instantly.",
  alternates: {
    canonical: "https://snapimg.site/convertpng",
  },
  keywords: [
    "convert to PNG",
    "PNG converter",
    "online PNG converter",
    "free PNG converter",
    "convert JPG to PNG",
    "convert WebP to PNG",
    "convert GIF to PNG",
    "best PNG converter online",
    "high-quality PNG converter",
    "transparent PNG converter"
  ],
  openGraph: {
    title: "Convert to PNG - Free Online Image Converter | SnapIMG",
    description: "Convert images to PNG format online for free with SnapIMG.",
    url: "https://snapimg.site/convertpng",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Convert Images to PNG Format",
  description: "Learn how to convert images to PNG format using SnapIMG.",
  step: [
    {
      "@type": "HowToStep",
      text: "Upload your image in JPG, WEBP, or GIF format.",
    },
    {
      "@type": "HowToStep",
      text: "Click 'Convert to PNG' to process the image.",
    },
    {
      "@type": "HowToStep",
      text: "Download the converted PNG image.",
    },
  ],
};

export default function ConvertPngPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ConvertPngClient />
    </>
  );
}
