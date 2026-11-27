import type { Metadata } from "next";
import CompressImagesClient from "./CompressImagesClient";

export const metadata: Metadata = {
  title: "Free Image Compressor - Compress Images Online Without Losing Quality | SnapIMG",
  description:
    "Compress images online for free using SnapIMG. Reduce file size of JPG, PNG, and WebP images with no quality loss. Fast, secure & easy image compression.",
  alternates: {
    canonical: "https://snapimg.site/compressimages",
  },
  keywords: [
    "compress images online",
    "image compressor",
    "reduce image size",
    "compress JPG",
    "compress PNG",
    "compress WebP",
    "online image optimizer",
    "free image compression",
    "best image compressor",
    "reduce image file size"
  ],
  openGraph: {
    title: "Compress Images Online - Free & Fast Image Compressor | SnapIMG",
    description: "Compress images online for free. Reduce JPG, PNG, or WebP file sizes instantly without losing quality. SnapIMG is the fastest online image compressor.",
    url: "https://snapimg.site/compressimages",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Compress Images Online",
  description: "Follow these steps to compress images online using SnapIMG.",
  step: [
    {
      "@type": "HowToStep",
      name: "Upload Your Image",
      text: "Select or drag and drop JPG, PNG, or WebP files.",
    },
    {
      "@type": "HowToStep",
      name: "Compress Image",
      text: "Click ‘Compress’ to reduce file size without quality loss.",
    },
    {
      "@type": "HowToStep",
      name: "Download Compressed Image",
      text: "Download and save your optimized image instantly.",
    }
  ]
};

export default function CompressImagesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <CompressImagesClient />
    </>
  );
}
