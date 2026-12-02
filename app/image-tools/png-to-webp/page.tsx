import type { Metadata } from "next";
import ConvertWebpClient from "@/app/convertwebp/ConvertWebpClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free PNG to WebP Converter Online — Keep Transparency | SnapImg",
  description:
    "Convert PNG to WebP online for free. Cut PNG file sizes by up to 70% while keeping full alpha transparency and boosting website speed.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/png-to-webp",
  },
  keywords: [
    "png to webp",
    "convert png to webp",
    "png to webp converter",
    "transparent png to webp",
    "online png to webp",
    "free png to webp",
  ],
  openGraph: {
    title: "Free PNG to WebP Converter Online — Keep Transparency | SnapImg",
    description: "Convert transparent PNG graphics into ultra-lightweight WebP images online.",
    url: "https://snapimg.site/image-tools/png-to-webp",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg PNG to WebP Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser PNG to WebP converter preserving alpha transparency for fast web delivery.",
};

const FAQ_ITEMS = [
  {
    q: "Does converting PNG to WebP keep transparent backgrounds?",
    a: "Yes. WebP natively supports an 8-bit alpha transparency channel, so transparent logos, UI graphics, and cutouts stay transparent at a fraction of the PNG file size.",
  },
  {
    q: "How much smaller is WebP compared to PNG?",
    a: "WebP files are typically 25% to 75% smaller than equivalent PNGs, dramatically improving Google Core Web Vitals and Largest Contentful Paint (LCP) scores.",
  },
  {
    q: "Are my PNG files uploaded to a server?",
    a: "No. Everything runs locally in your browser using HTML5 Canvas WebP encoding.",
  },
];

export default function PngToWebpPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Convert PNG to WebP Online</h1>
        <p className="tool-hero-desc">
          Shrink heavy PNG graphics into ultra-fast WebP images while preserving alpha transparency. 100% private in-browser conversion.
        </p>
      </div>

      <ConvertWebpClient />

      <ToolSeoContent
        toolName="PNG to WebP Converter"
        category="Image Tools"
        description="Modern browser-based PNG to WebP encoder built for web developers, designers, and SEO optimization."
        inputFormats={["PNG", "JPG", "GIF", "AVIF", "BMP"]}
        outputFormats={["WebP (With Transparency)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop one or more transparent or opaque PNG files into the upload zone above.",
          },
          {
            step: "Step 2",
            instruction: "SnapImg encodes each image to WebP locally with transparency preserved.",
          },
          {
            step: "Step 3",
            instruction: "Download individual WebP files or save all of them in a single ZIP archive.",
          },
        ]}
        features={[
          {
            title: "Preserves Alpha Transparency",
            description: "Keep transparent edges crisp while shrinking payload size dramatically.",
          },
          {
            title: "Core Web Vitals Boost",
            description: "Serve next-gen images recommended by Google Lighthouse and PageSpeed Insights.",
          },
          {
            title: "Batch Processing",
            description: "Convert dozens of PNG assets at once with zero server queue.",
          },
        ]}
        useCases={[
          {
            title: "Website Hero & Product Graphics",
            description: "Replace multi-megabyte PNGs with fast-loading WebP assets.",
          },
          {
            title: "Shopify, WordPress & Next.js Stores",
            description: "Speed up storefront product thumbnails and banners.",
          },
          {
            title: "App UI & Marketing Pages",
            description: "Reduce bandwidth costs without sacrificing sharp transparency.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "JPG to WebP Converter",
            description: "Convert JPEG photos into next-gen WebP format.",
            href: "/image-tools/jpg-to-webp",
          },
          {
            name: "WebP to PNG Converter",
            description: "Convert WebP files back to lossless PNG anytime.",
            href: "/image-tools/webp-to-png",
          },
          {
            name: "Image Compressor",
            description: "Fine-tune compression for PNG, JPG, and WebP.",
            href: "/compressimages",
          },
        ]}
      />
    </div>
  );
}
