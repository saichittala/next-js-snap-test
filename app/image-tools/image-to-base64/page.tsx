import type { Metadata } from "next";
import ImageToBase64Client from "./ImageToBase64Client";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Image to Base64 Converter — Data URI & HTML Embed | SnapImg",
  description:
    "Convert PNG, JPG, SVG, and WebP images into Base64 Data URIs online for free. Instantly generate HTML <img> tags, CSS background-image rules, and raw strings with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/image-to-base64",
  },
  keywords: [
    "image to base64",
    "convert image to base64",
    "image to data uri",
    "png to base64",
    "jpg to base64",
    "svg to base64",
    "base64 image encoder",
    "embed image in css"
  ],
  openGraph: {
    title: "Free Image to Base64 Converter — Data URI & HTML Embed | SnapImg",
    description: "Convert images to Base64 Data URIs online. Instant HTML tags, CSS snippets, and raw payloads with zero server uploads.",
    url: "https://snapimg.site/image-tools/image-to-base64",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image to Base64 Converter",
  operatingSystem: "All",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free client-side Image to Base64 Data URI encoder supporting PNG, JPG, WebP, SVG, and GIF.",
};

const FAQ_ITEMS = [
  {
    q: "Why convert images to Base64 Data URIs?",
    a: "Base64 encoding allows images to be embedded directly inside HTML documents, CSS stylesheets, or JSON payloads. This eliminates separate HTTP round-trips for small icons and avatars, reducing network latency.",
  },
  {
    q: "How much larger is a Base64 string compared to the binary image file?",
    a: "Base64 encoding represents 3 binary bytes as 4 ASCII characters, introducing approximately a 33% increase in text payload size. It is best used for small graphics (under 50KB) where eliminating HTTP overhead outweighs the file size increase.",
  },
  {
    q: "Are my uploaded photos or graphics sent to your servers?",
    a: "No. The entire Base64 encoding process is performed entirely in your browser using the HTML5 FileReader API. Your images never leave your local device.",
  },
  {
    q: "Which image formats can I convert to Base64?",
    a: "SnapImg supports all major web formats: PNG, JPG, JPEG, WebP, SVG, GIF, BMP, and ICO.",
  },
];

export default function ImageToBase64Page() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Image to Base64 Converter</h1>
        <p className="tool-hero-desc">
          Encode any image into a Base64 Data URI string. Copy formatted HTML &lt;img&gt; tags, CSS background declarations, or raw base64 payloads instantly.
        </p>
      </div>

      <ImageToBase64Client />

      <ToolSeoContent
        toolName="Image to Base64 Converter"
        category="Image Tools"
        description="Instant browser-native binary-to-text encoder converting raster and vector graphics into RFC 2397 compliant Data URIs for inline web development."
        inputFormats={["PNG", "JPG", "JPEG", "WebP", "SVG", "GIF", "BMP", "ICO"]}
        outputFormats={["Base64 Data URI", "HTML <img> Tag", "CSS background-image", "Raw Base64 Text"]}
        maxFileSize="50 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your image file or click to select a PNG, JPG, SVG, or WebP graphic.",
          },
          {
            step: "Step 2",
            instruction: "Review the generated Base64 Data URI, byte size comparisons, and real-time image preview.",
          },
          {
            step: "Step 3",
            instruction: "Click 'Copy Data URI', 'Copy HTML', or 'Download .txt' to embed directly into your code.",
          },
        ]}
        features={[
          "Generates RFC 2397 Data URIs with automatic MIME-type detection",
          "One-click copy snippets for HTML image tags, CSS backgrounds, and raw strings",
          "Real-time file size comparison displaying binary vs Base64 encoding overhead",
          "Zero server transfers — 100% private client-side execution in your browser",
        ]}
        specifications={[
          { label: "Encoding Standard", value: "RFC 4648 Base64 & RFC 2397 Data URI" },
          { label: "Supported Formats", value: "PNG, JPG, WebP, SVG, GIF, BMP, ICO" },
          { label: "Overhead Ratio", value: "~1.33x binary file size" },
          { label: "Browser Execution", value: "FileReader API Client Sandbox" },
          { label: "Security & Privacy", value: "Zero Data Stored or Transmitted" },
        ]}
        useCases={[
          {
            title: "Zero-Latency UI Icons",
            desc: "Inline small SVG icons or PNG avatars directly into CSS stylesheets to eliminate HTTP request waterfalls on page load.",
          },
          {
            title: "Single-File HTML Emails",
            desc: "Embed corporate logos directly into HTML newsletter templates to prevent blocked external image links in email clients.",
          },
          {
            title: "REST & GraphQL API Payloads",
            desc: "Send image data as JSON text attributes in API requests without requiring multi-part form data uploads.",
          },
          {
            title: "Canvas & WebGL Textures",
            desc: "Quickly paste image data into front-end code sandboxes, CodePen demos, and static mockups.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Large file causes browser freezing",
            solution: "Base64 strings over 10MB can strain browser memory. For photos larger than 1MB, prefer converting to WebP or hosting as static assets.",
          },
          {
            title: "Image appears broken when pasted into HTML",
            solution: "Ensure you use the complete 'Data URI' snippet with the 'data:image/...;base64,' prefix rather than just the raw string.",
          },
          {
            title: "CSS background doesn't render",
            solution: "Check for unescaped quotation marks in your stylesheet or verify that your CSS syntax wraps the URI in url(\"...\").",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "SVG to PNG", href: "/image-tools/svg-to-png", desc: "Rasterize vector icons to transparent PNG" },
          { name: "Base64 Encoder", href: "/developer-tools/base64-encoder", desc: "Encode arbitrary text and binary files" },
          { name: "Compress Images", href: "/compressimages", desc: "Reduce image file size before Base64 encoding" },
          { name: "Convert to WebP", href: "/convertwebp", desc: "Convert images to ultra-light modern WebP" },
        ]}
      />
    </div>
  );
}
