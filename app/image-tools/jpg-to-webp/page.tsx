import type { Metadata } from "next";
import ConvertWebpClient from "@/app/convertwebp/ConvertWebpClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free JPG to WebP Converter Online — Optimize for Web | SnapImg",
  description:
    "Convert JPG to WebP online for free. Boost Google PageSpeed scores with next-gen WebP compression that cuts file sizes by 30%+ with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/jpg-to-webp",
  },
  keywords: [
    "jpg to webp",
    "convert jpg to webp",
    "jpg to webp converter",
    "online jpg to webp",
    "free jpg to webp converter",
    "webp converter",
    "pagespeed image optimization",
    "next-gen image converter"
  ],
  openGraph: {
    title: "Free JPG to WebP Converter Online — Optimize for Web | SnapImg",
    description: "Convert JPG to WebP online for free with next-gen compression.",
    url: "https://snapimg.site/image-tools/jpg-to-webp",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg JPG to WebP Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser JPG to WebP conversion tool for web performance optimization.",
};

const FAQ_ITEMS = [
  {
    q: "Why should I convert JPG to WebP?",
    a: "WebP is Google's modern image format that delivers 25% to 35% smaller file sizes than equivalent JPEG images at identical visual quality, leading to faster website load times and higher Google PageSpeed rankings.",
  },
  {
    q: "Is WebP supported in all major browsers?",
    a: "Yes. WebP is supported in over 97% of global web browsers, including Google Chrome, Apple Safari (iOS and macOS), Mozilla Firefox, Microsoft Edge, and Opera.",
  },
  {
    q: "Are my images uploaded to external servers for conversion?",
    a: "No. SnapImg uses client-side HTML5 canvas encoding to generate WebP files right on your device. Zero bytes are uploaded to remote servers.",
  },
  {
    q: "Can I convert multiple JPG files to WebP at the same time?",
    a: "Yes. SnapImg supports batch conversion. You can drag and drop dozens of images and download all converted WebP files individually or in a ZIP archive.",
  },
];

export default function JpgToWebpPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert JPG to WebP Online</h1>
        <p className="tool-hero-desc">
          Convert standard JPEG photos into Google&apos;s next-gen WebP format. Shrink image payloads by 30%+ and boost Core Web Vitals with zero server uploads.
        </p>
      </div>

      <ConvertWebpClient />

      <ToolSeoContent
        toolName="JPG to WebP Converter"
        category="Image Tools"
        description="High-performance next-generation WebP encoder built to accelerate web page loading speeds and optimize media for modern web delivery."
        inputFormats={["JPG", "JPEG", "PNG", "GIF", "SVG"]}
        outputFormats={["WebP (Lossy & Lossless)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your JPG files into the upload box or browse from your device.",
          },
          {
            step: "Step 2",
            instruction: "Select your preferred WebP quality setting (defaults to recommended 85%).",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to WebP' and download your feather-light images.",
          },
        ]}
        features={[
          {
            title: "30%+ Bandwidth Reduction",
            description: "Advanced predictive coding produces significantly smaller files than JPEG without visible artifacts.",
          },
          {
            title: "Google Core Web Vitals Boost",
            description: "Directly improves Largest Contentful Paint (LCP) scores by dramatically speeding up hero image rendering.",
          },
          {
            title: "100% In-Browser Privacy",
            description: "Files are encoded using your local hardware. No remote server tracking, zero logs, zero storage.",
          },
        ]}
        useCases={[
          {
            title: "WordPress & Web Publishing",
            description: "Convert blog thumbnails and hero banners to WebP to eliminate PageSpeed warnings.",
          },
          {
            title: "Mobile App Development",
            description: "Reduce binary bundle sizes by replacing legacy PNG and JPEG assets with lightweight WebP graphics.",
          },
          {
            title: "E-Commerce Catalogues",
            description: "Speed up product listing pages to improve conversion rates and decrease bounce rates.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "Convert to JPG",
            description: "Convert images to standard JPEG for legacy hardware compatibility.",
            href: "/convertjpg",
          },
          {
            name: "Convert to PNG",
            description: "Export lossless 24-bit PNG files with alpha transparency.",
            href: "/convertpng",
          },
          {
            name: "Compress Images",
            description: "Further optimize WebP, PNG, and JPG images with custom compression levels.",
            href: "/compressimages",
          },
        ]}
        proTips={[
          "Quality 80–85% is the sweet spot for WebP photography, delivering the highest byte savings before compression becomes noticeable.",
          "Check our Image Optimization Guide for instructions on implementing HTML5 <picture> tags with WebP fallbacks.",
        ]}
      />
    </div>
  );
}
