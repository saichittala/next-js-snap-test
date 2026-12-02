import type { Metadata } from "next";
import ColorPickerClient from "./ColorPickerClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Image Color Picker Online Free — Extract HEX, RGB, HSL & Palette | SnapImg",
  description:
    "Pick exact HEX, RGB, and HSL colors from any image online for free. Automatically extract dominant color palettes from photos locally in your browser.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/color-picker",
  },
  keywords: [
    "image color picker",
    "color picker from image",
    "get hex code from image",
    "extract color palette from image",
    "eyedropper tool online",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image Color Picker",
  operatingSystem: "All",
  applicationCategory: "DesignApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free in-browser image color picker and dominant palette extractor.",
};

export default function ColorPickerPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Image Color Picker &amp; Palette Extractor</h1>
        <p className="tool-hero-desc">
          Click any pixel on your photo or design to copy its exact HEX, RGB, and HSL codes, or grab the automatically extracted dominant color palette.
        </p>
      </div>

      <ColorPickerClient />

      <ToolSeoContent
        toolName="Image Color Picker"
        category="Image Tools"
        description="Pixel-accurate HTML5 Canvas eyedropper and dominant color palette extractor running 100% locally."
        inputFormats={["JPG", "PNG", "WebP", "SVG", "GIF"]}
        outputFormats={["HEX", "RGB", "HSL"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          { step: "Step 1", instruction: "Drop any image or screenshot into the color picker." },
          { step: "Step 2", instruction: "Click anywhere on the image to sample a pixel's exact color." },
          { step: "Step 3", instruction: "Copy the HEX, RGB, or HSL value—or click any swatch in the extracted palette." },
        ]}
        features={[
          { title: "HEX, RGB & HSL Output", description: "Get instant CSS-ready color codes with one-click copy." },
          { title: "Dominant Palette Extraction", description: "Automatically surfaces the top 6 dominant colors from any photo." },
          { title: "Pixel-Accurate Sampling", description: "Reads full-resolution RGBA pixel values directly from HTML5 Canvas." },
        ]}
        useCases={[
          { title: "UI & Brand Design", description: "Extract matching brand colors from logos, screenshots, or moodboards." },
          { title: "Web Development", description: "Grab exact HEX and HSL values for CSS variables and themes." },
        ]}
        relatedTools={[
          { name: "Image to SVG", href: "/image-tools/image-to-svg", description: "Trace raster logos into clean vector SVG." },
          { name: "Image to Base64", href: "/image-tools/image-to-base64", description: "Convert images into inline CSS Data URIs." },
        ]}
        faqItems={[
          {
            q: "How accurate is the color sampling?",
            a: "It reads exact 8-bit RGBA pixel values directly from the full-resolution HTML5 Canvas.",
          },
          {
            q: "Are my designs uploaded to any server?",
            a: "No. Everything is processed locally inside your browser.",
          },
        ]}
      />
    </div>
  );
}
