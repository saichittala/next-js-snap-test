import type { Metadata } from "next";
import RemoveBgClient from "./RemoveBgClient";

export const metadata: Metadata = {
  title: "AI Background Remover - Free Transparent PNG Maker | SnapIMG",
  description:
    "Remove image backgrounds automatically with BiRefNet AI. Get high-precision transparent PNGs or custom color backgrounds instantly in seconds.",
  alternates: {
    canonical: "https://snapimg.site/removebg",
  },
  keywords: [
    "remove background",
    "background remover",
    "BiRefNet",
    "transparent PNG",
    "cutout image",
    "free background remover",
    "AI photo background removal",
    "white background product photo"
  ],
  openGraph: {
    title: "AI Background Remover - BiRefNet Powered | SnapIMG",
    description: "Remove background from photos with state-of-the-art BiRefNet AI. 100% free.",
    url: "https://snapimg.site/removebg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Remove Background from Photos Online",
  description: "Learn how to remove backgrounds with BiRefNet AI on SnapIMG.",
  step: [
    {
      "@type": "HowToStep",
      text: "Upload your photo in JPG, PNG, or WebP format.",
    },
    {
      "@type": "HowToStep",
      text: "BiRefNet AI segments the foreground with hair-level precision.",
    },
    {
      "@type": "HowToStep",
      text: "Compare before and after, choose transparent or colored background, and download.",
    },
  ],
};

export default function RemoveBgPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <RemoveBgClient />
    </>
  );
}
