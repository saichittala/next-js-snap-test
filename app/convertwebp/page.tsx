import type { Metadata } from "next";
import ConvertWebpClient from "./ConvertWebpClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Convert to WebP — Free Online Next-Gen Image Converter | SnapIMG",
  description:
    "Convert JPG, PNG, and GIF images to WebP format online for free. Reduce file size by up to 80% while preserving crisp resolution, transparency, and Core Web Vitals speed.",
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
    "compress image for web"
  ],
  openGraph: {
    title: "Convert to WebP — Free Online Next-Gen Image Converter | SnapIMG",
    description: "Convert images to WebP format online for free with SnapIMG. Cut file sizes by up to 80% with zero server uploads.",
    url: "https://snapimg.site/convertwebp",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Convert to WebP",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser image to WebP converter reducing page weight and boosting Core Web Vitals with zero server uploads.",
};

const FAQ_ITEMS = [
  {
    q: "How much file size do I save by converting to WebP?",
    a: "WebP images are typically 25%–35% smaller than comparable JPEGs and up to 70%–80% smaller than PNGs, with virtually imperceptible difference in visual quality.",
  },
  {
    q: "Does WebP support transparent backgrounds?",
    a: "Yes. WebP fully supports 8-bit alpha channel transparency (just like PNG), allowing you to display transparent logos, icons, and product cutouts with a fraction of the file size.",
  },
  {
    q: "Do all web browsers support WebP images?",
    a: "Yes. WebP is supported by over 97.8% of web browsers globally, including Google Chrome, Apple Safari (iOS and macOS), Mozilla Firefox, Microsoft Edge, and Opera.",
  },
  {
    q: "Are my uploaded photos sent to external servers?",
    a: "No. Conversion occurs 100% locally inside your web browser using HTML5 Canvas WebP encoders. Your files never leave your device.",
  },
];

export default function ConvertWebpPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert Images to WebP Online</h1>
        <p className="tool-hero-desc">
          Accelerate your website performance. Convert JPG, PNG, and GIF into modern WebP format with up to 80% file size reduction and full transparency support.
        </p>
      </div>

      <ConvertWebpClient />

      <ToolSeoContent
        toolName="Convert to WebP"
        category="Image Tools"
        description="Next-generation client-side image converter compressing graphics into Google's WebP codec for ultra-fast website loading, superior SEO rankings, and zero data leakage."
        inputFormats={["PNG", "JPG", "JPEG", "GIF", "BMP", "SVG"]}
        outputFormats={["WebP (Lossy & Lossless Alpha)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your JPG, PNG, or GIF files into the conversion dropzone.",
          },
          {
            step: "Step 2",
            instruction: "Preview your uploaded images and check initial dimensions.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to WebP' to encode instantly in your browser and download individual files or a ZIP archive.",
          },
        ]}
        features={[
          "Up to 80% file size reduction compared to legacy PNG and uncompressed JPG assets",
          "Full 8-bit alpha transparency channel preservation for website logos and icons",
          "Dramatically improves Google Core Web Vitals (Largest Contentful Paint)",
          "100% in-browser processing guaranteeing complete confidentiality for corporate media",
        ]}
        specifications={[
          { label: "Codec Engine", value: "Google WebP (VP8 Predictive Encoding)" },
          { label: "Global Browser Reach", value: "97.8% (Chrome, Safari, Firefox, Edge)" },
          { label: "Transparency", value: "Full 8-bit Alpha Channel Support" },
          { label: "Processing Pipeline", value: "Local Browser Web Worker Sandbox" },
          { label: "Pricing & Usage", value: "100% Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Core Web Vitals & SEO Boost",
            desc: "Convert heavy hero banners and product catalogs into WebP to slash Largest Contentful Paint (LCP) times under 2.0s.",
          },
          {
            title: "E-Commerce Storefronts",
            desc: "Optimize thousands of Shopify, WooCommerce, or custom product photos to improve mobile checkout conversion rates.",
          },
          {
            title: "Mobile App Asset Optimization",
            desc: "Reduce download bundle sizes for iOS and Android apps by replacing bloated PNG resources with lightweight WebP equivalents.",
          },
          {
            title: "Blog & Editorial Publishing",
            desc: "Serve lightweight feature images and infographics on WordPress or Next.js blogs without overwhelming CDN bandwidth budgets.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Image appears slightly compressed",
            solution: "SnapImg balances optimal file savings with high visual fidelity. For artwork requiring 100% exact pixels, consider keeping assets in lossless PNG format.",
          },
          {
            title: "Older desktop software cannot open WebP",
            solution: "While all web browsers open WebP natively, older image viewers like Photoshop CS6 require a free WebP plugin. You can also use our Convert to PNG tool to convert back.",
          },
          {
            title: "Batch upload takes a few seconds to begin",
            solution: "WebP predictive encoding requires intensive mathematical compression. On older laptops, allow a brief moment for browser CPU cores to finish.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Convert to PNG", href: "/convertpng", desc: "Convert WebP back to lossless PNG" },
          { name: "Convert to JPG", href: "/convertjpg", desc: "Convert WebP to universal JPG format" },
          { name: "Compress Images", href: "/compressimages", desc: "Further shrink images with custom quality sliders" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Resize dimensions in pixels or percentages" },
        ]}
      />
    </div>
  );
}
