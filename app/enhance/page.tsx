import type { Metadata } from "next";
import EnhanceClient from "./EnhanceClient";

export const metadata: Metadata = {
  title: "AI Photo Enhancer & Upscaler - Remini-Style Quality | SnapIMG",
  description:
    "Restore old photos, enhance facial details, upscale 2x and 4x up to 4K, denoise, and deblur images with SnapImg's open-source AI Photo Studio.",
  alternates: {
    canonical: "https://snapimg.site/enhance",
  },
  keywords: [
    "AI photo enhancer",
    "image upscaler",
    "face restoration",
    "GFPGAN",
    "Real-ESRGAN",
    "Remini alternative",
    "old photo restoration",
    "4K image enhancer",
    "photo denoiser",
    "deblur image"
  ],
  openGraph: {
    title: "AI Photo Enhancer & Upscaler | SnapIMG",
    description: "Self-hosted Remini-grade AI photo enhancement, face restoration, and 4K upscaling.",
    url: "https://snapimg.site/enhance",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Enhance and Upscale Images with AI",
  description: "Learn how to restore faces, upscale to 4K, and enhance photos with SnapIMG AI.",
  step: [
    {
      "@type": "HowToStep",
      text: "Upload your portrait, old photo, or compressed image.",
    },
    {
      "@type": "HowToStep",
      text: "Select enhancement mode (Full, Face Restore, 2x, 4x, HD to 4K, Old Photo).",
    },
    {
      "@type": "HowToStep",
      text: "Use the Before/After slider to inspect restored micro-textures, then download your ultra-HD image.",
    },
  ],
};

export default function EnhancePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <EnhanceClient />
    </>
  );
}
