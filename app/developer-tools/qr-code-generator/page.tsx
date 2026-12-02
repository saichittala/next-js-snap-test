import type { Metadata } from "next";
import QrCodeGeneratorClient from "./QrCodeGeneratorClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free QR Code Generator — Create Custom PNG & SVG QR Codes | SnapImg",
  description:
    "Generate custom QR codes for URLs, Wi-Fi networks, text, and email online for free. Customize colors, size up to 2048px, and download crisp PNG or vector SVG.",
  alternates: {
    canonical: "https://snapimg.site/developer-tools/qr-code-generator",
  },
  keywords: [
    "qr code generator",
    "free qr code generator",
    "create qr code online",
    "wifi qr code generator",
    "svg qr code",
    "custom qr code",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg QR Code Generator",
  operatingSystem: "All",
  applicationCategory: "UtilitiesApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free client-side QR code generator with PNG and vector SVG export.",
};

export default function QrCodeGeneratorPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Online QR Code Generator</h1>
        <p className="tool-hero-desc">
          Create high-resolution QR codes for links, Wi-Fi credentials, text, and email. Export as lossless PNG or scalable SVG with zero tracking or expiration.
        </p>
      </div>

      <QrCodeGeneratorClient />

      <ToolSeoContent
        toolName="QR Code Generator"
        category="Developer Tools"
        description="Instant ISO/IEC 18004 QR code generator running 100% in your browser with custom colors, error correction levels, and vector SVG export."
        inputFormats={["URLs", "Plain Text", "Wi-Fi Credentials", "Email"]}
        outputFormats={["PNG (up to 2048px)", "SVG (Vector)"]}
        maxFileSize="Unlimited"
        howToSteps={[
          { step: "Step 1", instruction: "Choose a content type (URL, Text, Wi-Fi, or Email) and enter your details." },
          { step: "Step 2", instruction: "Customize foreground/background colors, error correction, and export resolution." },
          { step: "Step 3", instruction: "Download your QR code as a crisp PNG image or scalable SVG vector file." },
        ]}
        features={[
          { title: "Static & Permanent", description: "QR codes encode data directly with zero redirect servers or expiration." },
          { title: "PNG & Vector SVG", description: "Export raster PNGs up to 2048px or infinitely scalable SVG vectors." },
          { title: "Wi-Fi & Email Presets", description: "One-tap templates for instant Wi-Fi sharing and mailto links." },
        ]}
        useCases={[
          { title: "Restaurant & Retail Menus", description: "Print high-resolution SVG QR codes on flyers, tables, and packaging." },
          { title: "Guest Wi-Fi Access", description: "Let visitors scan to join your Wi-Fi network without typing passwords." },
        ]}
        relatedTools={[
          { name: "Image to Base64", href: "/image-tools/image-to-base64", description: "Embed QR images as inline Data URIs." },
          { name: "Favicon Generator", href: "/image-tools/favicon-generator", description: "Create multi-size web & PWA icons." },
        ]}
        faqItems={[
          {
            q: "Do SnapImg QR codes ever expire?",
            a: "No. SnapImg generates static, standards-compliant QR codes that encode your data directly into the pattern—no redirect servers or subscriptions.",
          },
          {
            q: "Should I download PNG or SVG?",
            a: "Use SVG for print materials, banners, and logos since it scales infinitely. Use PNG for social media, slides, and quick sharing.",
          },
        ]}
      />
    </div>
  );
}
