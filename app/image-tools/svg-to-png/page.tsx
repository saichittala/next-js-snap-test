import type { Metadata } from "next";
import SvgToPngClient from "./SvgToPngClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free SVG to PNG Converter — High-Resolution Rasterizer | SnapImg",
  description:
    "Convert SVG vector graphics to transparent PNG images online for free. Scale to 1x, 2x, 4x, or 8x high-DPI resolution with zero quality loss and zero uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/svg-to-png",
  },
  keywords: [
    "svg to png",
    "convert svg to png",
    "svg to png converter",
    "high resolution svg to png",
    "vector to raster",
    "svg to transparent png",
    "svg converter online",
    "export svg as png"
  ],
  openGraph: {
    title: "Free SVG to PNG Converter — High-Resolution Rasterizer | SnapImg",
    description: "Convert SVG vector graphics to transparent PNG images online with custom scale up to 8x.",
    url: "https://snapimg.site/image-tools/svg-to-png",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg SVG to PNG Converter",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser SVG vector to PNG raster converter with ultra-crisp resolution scaling.",
};

const FAQ_ITEMS = [
  {
    q: "How does the resolution scaling work (1x to 8x)?",
    a: "Because SVG is a vector format defined mathematically, it can be rasterized at any pixel density. Choosing 2x (Retina), 4x (Ultra HD), or 8x renders your vector paths at high pixel counts without blurring, pixelation, or jagged edges.",
  },
  {
    q: "Is transparency preserved in the converted PNG?",
    a: "Yes. By default, transparent backgrounds in your SVG file remain 100% transparent in the resulting PNG. You can also toggle a solid background color if required.",
  },
  {
    q: "Does this converter work with embedded fonts and CSS?",
    a: "Standard SVG fonts, inline styles, gradients, and CSS styling are fully rendered using your browser's native SVG rendering engine.",
  },
  {
    q: "Are my SVG files uploaded to a remote server?",
    a: "No. The entire vector-to-raster translation runs inside your browser using the HTML5 Canvas API and XML DOM parser. Your design assets never leave your computer.",
  },
];

export default function SvgToPngPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Online SVG to PNG Converter</h1>
        <p className="tool-hero-desc">
          Rasterize SVG vector graphics into high-resolution transparent PNGs. Select up to 8x scaling for ultra-sharp icons, illustrations, and logos.
        </p>
      </div>

      <SvgToPngClient />

      <ToolSeoContent
        toolName="SVG to PNG Converter"
        category="Image Tools"
        description="High-definition vector-to-raster conversion engine rendering scalable SVG markup into crystal-clear PNG graphics with alpha channel preservation."
        inputFormats={["SVG", "SVGZ"]}
        outputFormats={["PNG (Lossless Alpha)"]}
        maxFileSize="50 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Upload or drag-and-drop your SVG graphic or vector illustration.",
          },
          {
            step: "Step 2",
            instruction: "Choose your target scaling multiplier (1x standard, 2x Retina, 4x Ultra HD, or 8x Print Grade).",
          },
          {
            step: "Step 3",
            instruction: "Click 'Convert to PNG' to rasterize in real time and download your crisp transparent image.",
          },
        ]}
        features={[
          "Zero vector distortion with customizable scale up to 8x multiplier",
          "Full alpha transparency channel preservation for web and app icons",
          "Real-time visual preview of SVG markup and dimensions before export",
          "Instant client-side processing with zero server uploads and zero privacy risk",
        ]}
        specifications={[
          { label: "Rendering Engine", value: "Browser Vector Canvas Pipeline" },
          { label: "Transparency Support", value: "32-bit RGBA Alpha Channel" },
          { label: "Max Resolution", value: "Up to 16,384 x 16,384 pixels (8x)" },
          { label: "Supported Input", value: ".svg, .svgz vector files" },
          { label: "Processing Environment", value: "Local Client Browser Sandbox" },
          { label: "Usage Limits", value: "100% Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "App & Website Icons",
            desc: "Convert vector SVG icons into standard PNG favicons, iOS app icons, and Android drawable assets at exact pixel densities.",
          },
          {
            title: "Print & Merch Production",
            desc: "Scale brand logos to 4x or 8x DPI for crisp merchandise printing, embroidery, and marketing collateral without pixelation.",
          },
          {
            title: "Social Media Graphics",
            desc: "Render vector illustrations and banners into high-compatibility PNGs for platforms like X, LinkedIn, and Instagram that reject SVG files.",
          },
          {
            title: "Presentation Slides",
            desc: "Embed high-contrast graphics and diagrams directly into PowerPoint, Google Slides, or Keynote presentations.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Text renders in default fallback font",
            solution: "Ensure custom web fonts are converted to path curves (outlines) in your vector editor before exporting the SVG.",
          },
          {
            title: "Black box instead of transparent background",
            solution: "Check if your SVG has a root <rect fill='black'> background element, or select transparent mode in your export settings.",
          },
          {
            title: "Canvas size exceeds browser memory",
            solution: "For extraordinarily complex illustrations, use the 2x or 4x scale preset instead of 8x to avoid browser RAM limits.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
          { name: "Convert to PNG", href: "/convertpng", desc: "Convert JPG and WebP images to lossless PNG" },
          { name: "Image to Base64", href: "/image-tools/image-to-base64", desc: "Embed raster images directly into CSS or HTML" },
          { name: "Compress Images", href: "/compressimages", desc: "Shrink PNG file sizes by up to 80%" },
        ]}
      />
    </div>
  );
}
