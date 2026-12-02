import type { Metadata } from "next";
import WatermarkImageClient from "./WatermarkImageClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Add Watermark to Image Online Free — Text & Logo Watermark | SnapImg",
  description:
    "Add custom text or logo watermarks to photos online for free. Control opacity, rotation, tiled grid patterns, and export PNG, JPG, or WebP privately in your browser.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/watermark-image",
  },
  keywords: [
    "watermark image online",
    "add watermark to photo",
    "image watermark generator",
    "add logo to photo",
    "copyright watermark online",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Watermark Image Tool",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free in-browser image watermarking tool supporting text, logos, and tiled patterns.",
};

export default function WatermarkImagePage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Add Watermark to Image Online</h1>
        <p className="tool-hero-desc">
          Protect your photos and designs with custom text or transparent logo watermarks. Adjust opacity, rotation, and tiled grid spacing locally with zero uploads.
        </p>
      </div>

      <WatermarkImageClient />

      <ToolSeoContent
        toolName="Watermark Image"
        category="Image Tools"
        description="Client-side photo watermarking studio with live HTML5 Canvas preview, diagonal tiling, and multi-format export."
        inputFormats={["JPG", "PNG", "WebP", "GIF"]}
        outputFormats={["PNG", "JPG", "WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          { step: "Step 1", instruction: "Drop your photo into the watermark workspace." },
          { step: "Step 2", instruction: "Choose Text or Logo mode, then customize position, opacity, and rotation." },
          { step: "Step 3", instruction: "Select PNG, JPG, or WebP and download your watermarked image." },
        ]}
        features={[
          { title: "Text & Logo Watermarks", description: "Overlay custom copyright text or transparent PNG/SVG brand logos." },
          { title: "Tiled Grid Pattern", description: "Repeat angled watermarks across the entire image for maximum protection." },
          { title: "100% Client-Side", description: "Your original photos never leave your device." },
        ]}
        useCases={[
          { title: "Photography Proofs", description: "Brand client preview galleries before final delivery." },
          { title: "E-Commerce Listings", description: "Protect product photos from unauthorized reuse." },
        ]}
        relatedTools={[
          { name: "Compress Images", href: "/compressimages", description: "Shrink watermarked images for faster web loading." },
          { name: "Image Resizer", href: "/image-tools/image-resizer", description: "Resize photos to exact pixel dimensions." },
        ]}
        faqItems={[
          {
            q: "Can I repeat the watermark across the whole photo?",
            a: "Yes. Set Position to 'Tiled Grid (Repeat)' and adjust the rotation angle and opacity for full-image protection.",
          },
          {
            q: "Are my photos uploaded to a server?",
            a: "No. All watermarking happens locally inside your browser using HTML5 Canvas.",
          },
        ]}
      />
    </div>
  );
}
