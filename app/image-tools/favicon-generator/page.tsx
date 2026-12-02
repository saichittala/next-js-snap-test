import type { Metadata } from "next";
import FaviconGeneratorClient from "./FaviconGeneratorClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Favicon & ICO Generator Online — PNG to ICO & App Icons | SnapImg",
  description:
    "Convert PNG, JPG, or SVG into a multi-size favicon.ico (16x16, 32x32, 48x48), Apple Touch Icon (180x180), and Android PWA icons with site.webmanifest.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/favicon-generator",
  },
  keywords: [
    "favicon generator",
    "png to ico",
    "ico converter",
    "favicon.ico generator",
    "apple touch icon generator",
    "pwa icon generator",
    "create favicon online",
  ],
  openGraph: {
    title: "Free Favicon & ICO Generator Online — PNG to ICO & App Icons | SnapImg",
    description: "Generate multi-resolution favicon.ico and full web app icon packs locally in your browser.",
    url: "https://snapimg.site/image-tools/favicon-generator",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Favicon & ICO Generator",
  operatingSystem: "All",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser PNG/SVG to favicon.ico and PWA app icon pack generator.",
};

const FAQ_ITEMS = [
  {
    q: "What sizes are included inside the generated favicon.ico?",
    a: "SnapImg bundles 16×16, 32×32, and 48×48 pixel layers inside a standard multi-resolution favicon.ico file so browser tabs, bookmarks, and desktop shortcuts all look sharp.",
  },
  {
    q: "What else is included in the ZIP download?",
    a: "Along with favicon.ico, the pack includes favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png (180×180), android-chrome-192x192.png, android-chrome-512x512.png, and a ready-to-use site.webmanifest file.",
  },
  {
    q: "Are my logos uploaded to a server?",
    a: "No. Icon resizing, rounding, and ICO binary assembly run 100% locally inside your browser.",
  },
];

export default function FaviconGeneratorPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Favicon &amp; ICO Generator</h1>
        <p className="tool-hero-desc">
          Convert any logo or image into a multi-size favicon.ico, Apple Touch Icon, and Android PWA icon bundle in one click.
        </p>
      </div>

      <FaviconGeneratorClient />

      <ToolSeoContent
        toolName="Favicon & ICO Generator"
        category="Image Tools"
        description="Complete client-side PNG-to-ICO and web app icon pack generator for websites, Next.js apps, and PWAs."
        inputFormats={["PNG", "SVG", "JPG", "WebP"]}
        outputFormats={["ICO (16/32/48px)", "PNG (16–512px)", "site.webmanifest"]}
        maxFileSize="50 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Upload your square logo or icon image (PNG or SVG with transparent background works best).",
          },
          {
            step: "Step 2",
            instruction: "Choose Fit or Fill scaling and optional Square, Rounded, or Circle framing while inspecting the live browser tab preview.",
          },
          {
            step: "Step 3",
            instruction: "Download the full ZIP icon pack or save favicon.ico directly.",
          },
        ]}
        features={[
          {
            title: "True Multi-Size .ICO Binary",
            description: "Packs 16×16, 32×32, and 48×48 layers into a single standard favicon.ico file.",
          },
          {
            title: "Complete Web & Mobile Set",
            description: "Includes Apple Touch Icon (180×180), Android Chrome icons (192×192, 512×512), and site.webmanifest.",
          },
          {
            title: "Live Browser Tab Preview",
            description: "Preview exactly how your icon will appear inside a real browser tab before downloading.",
          },
        ]}
        useCases={[
          {
            title: "Next.js, React & WordPress Sites",
            description: "Drop the generated icons straight into your public/ or app/ directory.",
          },
          {
            title: "Progressive Web Apps (PWAs)",
            description: "Get 192×192 and 512×512 manifest icons pre-configured in site.webmanifest.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "SVG to PNG Rasterizer",
            description: "Render vector logos into crisp high-DPI PNG assets.",
            href: "/image-tools/svg-to-png",
          },
          {
            name: "Image Cropper & Rotator",
            description: "Crop your logo to a clean 1:1 square before generating icons.",
            href: "/image-tools/image-cropper",
          },
          {
            name: "Background Remover",
            description: "Remove solid backgrounds from logos for transparent favicons.",
            href: "/removebg",
          },
        ]}
      />
    </div>
  );
}
