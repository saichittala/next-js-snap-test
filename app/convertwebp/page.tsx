import type { Metadata } from "next";
import ConvertWebpClient from "./ConvertWebpClient";

export const metadata: Metadata = {
  title: "Convert to WebP - Free Online Image to WebP Converter | SnapIMG",
  description:
    "Convert images to WebP format online for free. Drag and drop your JPG, PNG, or GIF files and download high-quality WebP images instantly.",
  alternates: {
    canonical: "https://snapimg.site/convertwebp",
  },
  keywords: [
    "convert to WebP",
    "image to WebP converter",
    "free WebP converter",
    "online WebP converter",
    "convert JPG to WebP",
    "convert PNG to WebP",
    "convert GIF to WebP",
    "best WebP converter online",
    "high-quality WebP conversion"
  ],
  openGraph: {
    title: "Convert to WebP - Free Online Image to WebP Converter | SnapIMG",
    description: "Convert images to WebP format online for free with SnapIMG.",
    url: "https://snapimg.site/convertwebp",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Convert Images to WebP Format",
  description: "Learn how to convert images to WebP format using SnapIMG.",
  step: [
    {
      "@type": "HowToStep",
      text: "Upload your image in JPG, PNG, or GIF format.",
    },
    {
      "@type": "HowToStep",
      text: "Click 'Convert to WebP' to process the image.",
    },
    {
      "@type": "HowToStep",
      text: "Download the converted WebP image.",
    },
  ],
};

export default function ConvertWebpPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ConvertWebpClient />
    </>
  );
}
