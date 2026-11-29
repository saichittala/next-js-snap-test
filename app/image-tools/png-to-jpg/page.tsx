import type { Metadata } from "next";
import ConvertJpgClient from "@/app/convertjpg/ConvertJpgClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free PNG to JPG Converter Online — Fast & Private | SnapImg",
  description:
    "Convert PNG to JPG online for free. Drag and drop PNG graphics and download lightweight, high-compatibility JPG photos instantly with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/png-to-jpg",
  },
  keywords: [
    "png to jpg",
    "convert png to jpg",
    "png to jpg converter",
    "online png to jpg",
    "free png to jpg converter",
    "png to jpeg",
    "compress png to jpg",
    "image converter"
  ],
  openGraph: {
    title: "Free PNG to JPG Converter Online — Fast & Private | SnapImg",
    description: "Convert PNG to JPG online for free with instant client-side conversion.",
    url: "https://snapimg.site/image-tools/png-to-jpg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg PNG to JPG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser PNG to JPG conversion tool with zero server uploads.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert PNG to JPG format?",
    a: "PNG files are uncompressed or losslessly compressed, meaning photographic PNGs can be 5 to 10 times larger than JPEGs. Converting to JPG dramatically reduces file size, saving bandwidth and storage.",
  },
  {
    q: "What happens to transparent backgrounds when converting PNG to JPG?",
    a: "Because the JPEG specification does not support alpha transparency channels, any transparent pixels are automatically composited onto a clean white background during conversion.",
  },
  {
    q: "Are my PNG files stored or uploaded to remote servers?",
    a: "Never. All conversions happen entirely on your computer or phone using HTML5 Canvas rendering. Your files remain 100% private.",
  },
  {
    q: "Can I adjust the JPEG output compression quality?",
    a: "Yes. SnapImg allows you to adjust the quality slider between 60% and 100% to find your ideal balance of visual clarity and file size savings.",
  },
];

export default function PngToJpgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert PNG to JPG Online</h1>
        <p className="tool-hero-desc">
          Transform heavy PNG graphics into compact, universally compatible JPEG images with customizable quality. 100% private in your browser.
        </p>
      </div>

      <ConvertJpgClient />

      <ToolSeoContent
        toolName="PNG to JPG Converter"
        category="Image Tools"
        description="High-speed in-browser PNG to JPEG converter delivering massive file size reductions without compromising visual clarity."
        inputFormats={["PNG", "WebP", "GIF", "SVG"]}
        outputFormats={["JPG / JPEG"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drag and drop one or more PNG files into the upload box above.",
          },
          {
            step: "Step 2",
            instruction: "Choose your target JPEG compression quality (defaults to optimal 90%).",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to JPG' and download your converted images instantly.",
          },
        ]}
        features={[
          {
            title: "Massive File Size Reduction",
            description: "Reduce file sizes by up to 85% compared to raw PNGs, ideal for email attachments and web upload limits.",
          },
          {
            title: "Zero Server Uploads",
            description: "Files are processed in memory inside your browser sandbox. Completely safe for personal and business records.",
          },
          {
            title: "Universal Compatibility",
            description: "JPEG files open effortlessly across all legacy operating systems, smart TVs, cameras, and mobile devices.",
          },
        ]}
        useCases={[
          {
            title: "Email & Chat Sharing",
            description: "Quickly convert large 15MB PNG screenshots into 800KB JPEGs to share without exceeding email attachment limits.",
          },
          {
            title: "E-Commerce & Marketplaces",
            description: "Meet Amazon, eBay, and Shopify JPEG image requirements with standardized color profiles.",
          },
          {
            title: "Social Media Uploads",
            description: "Optimize images for platforms that automatically recompress PNGs and strip color accuracy.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "JPG to PNG Converter",
            description: "Convert JPG photos back into lossless PNG files.",
            href: "/image-tools/jpg-to-png",
          },
          {
            name: "Convert to WebP",
            description: "Convert PNG to WebP to maintain transparency while reducing file sizes.",
            href: "/convertwebp",
          },
          {
            name: "Compress Images",
            description: "Compress existing JPG and PNG files with custom quality controls.",
            href: "/compressimages",
          },
        ]}
        proTips={[
          "If your image has a transparent background that you want to preserve while keeping file sizes small, use Convert to WebP instead of JPG.",
          "Setting JPEG quality to 85–90% produces virtually indistinguishable visual quality while halving file size.",
        ]}
      />
    </div>
  );
}
