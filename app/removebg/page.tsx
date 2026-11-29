import type { Metadata } from "next";
import RemoveBgClient from "./RemoveBgClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "AI Background Remover — Free Transparent PNG Cutout Maker | SnapIMG",
  description:
    "Remove image backgrounds automatically with BiRefNet neural AI. Get hair-level precision transparent PNGs or solid color backdrops instantly. Fast, free, and works on all devices.",
  alternates: {
    canonical: "https://snapimg.site/removebg",
  },
  keywords: [
    "remove background",
    "background remover",
    "BiRefNet",
    "transparent PNG",
    "cutout image",
    "free background remover",
    "AI photo background removal",
    "white background product photo",
    "remove bg online"
  ],
  openGraph: {
    title: "AI Background Remover — BiRefNet Powered | SnapIMG",
    description: "Remove background from photos with state-of-the-art BiRefNet AI. 100% free and private.",
    url: "https://snapimg.site/removebg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg AI Background Remover",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "AI-driven neural background removal tool isolating people, products, and objects with hair-level alpha matting.",
};

const FAQ_ITEMS = [
  {
    q: "How does the AI Background Remover separate complex subjects?",
    a: "SnapImg utilizes state-of-the-art bilateral reference neural networks (BiRefNet). It evaluates high-frequency boundaries to cleanly distinguish delicate foreground elements like flyaway hair strands, fur, lace, and semi-transparent glass.",
  },
  {
    q: "Can I replace the background with a solid color instead of transparent?",
    a: "Yes. In the right control panel, you can choose between 100% transparent PNG, clean white (ideal for Amazon/eBay listings), dark charcoal, or vibrant solid colors.",
  },
  {
    q: "Does this tool work on mobile phones and tablets?",
    a: "Yes. SnapImg features a dual-mode pipeline. If neural network acceleration is delayed, an intelligent client-side canvas fallback processes your image instantly, ensuring a flawless experience on iOS, Android, and desktop.",
  },
  {
    q: "Are my photos kept private?",
    a: "Yes. Images processed through our local fallback never leave your browser. Accelerated neural processing jobs are flushed from temporary GPU memory immediately after the alpha mask is generated.",
  },
];

export default function RemoveBgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">AI Background Remover</h1>
        <p className="tool-hero-desc">
          Remove backgrounds from portraits, e-commerce products, and pets with hair-level precision. Export transparent PNGs or custom studio backdrops in seconds.
        </p>
      </div>

      <RemoveBgClient />

      <ToolSeoContent
        toolName="AI Background Remover"
        category="AI Studio"
        description="Next-generation neural alpha-matting engine isolating subjects from complex backdrops with sub-pixel edge detection and universal cross-device reliability."
        inputFormats={["JPG", "JPEG", "PNG", "WebP"]}
        outputFormats={["Transparent PNG", "Solid Color JPG/PNG"]}
        maxFileSize="30 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your portrait, product photo, or animal picture into the studio.",
          },
          {
            step: "Step 2",
            instruction: "Click 'Remove Background' to initiate neural segmentation with animated progress.",
          },
          {
            step: "Step 3",
            instruction: "Preview your transparent cutout or choose a background color, then download your finished PNG.",
          },
        ]}
        features={[
          "BiRefNet neural alpha-matting capturing fine flyaway hair, fur, and intricate edges",
          "One-click background color selector (transparent, clean white, dark, custom)",
          "Universal fallback engine guaranteeing instant results across mobile and desktop devices",
          "Zero watermarks, zero subscription fees, and no mandatory account signups",
        ]}
        specifications={[
          { label: "Neural Model", value: "BiRefNet High-Resolution Bilateral Alpha Matting" },
          { label: "Alpha Precision", value: "Sub-pixel 8-bit feathering" },
          { label: "Average Speed", value: "1.2s - 3.8s per image" },
          { label: "Device Compatibility", value: "iPhone, Android, Mac, Windows, Linux" },
          { label: "Pricing", value: "Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "E-Commerce Marketplaces",
            desc: "Generate Amazon, eBay, and Shopify compliant pure-white product cutouts in seconds without manual lasso tools.",
          },
          {
            title: "Profile Pictures & ID Photos",
            desc: "Isolate portraits to place against clean gradient backgrounds for corporate badges, resumes, and LinkedIn profiles.",
          },
          {
            title: "Marketing & Graphic Design",
            desc: "Create dynamic promotional banners, YouTube video thumbnails, and podcast cover art by layering subject cutouts.",
          },
          {
            title: "Car Dealerships & Real Estate",
            desc: "Swap cluttered parking lots or busy street backgrounds with pristine showroom backdrops for vehicle listings.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Low contrast subject against background",
            solution: "If the subject wears clothing identical in color to the backdrop, ensure good lighting or use a slightly brighter input photo.",
          },
          {
            title: "Processing shows skeleton animation",
            solution: "The laser beam and pulsing icon indicate real-time neural matting. Jobs complete automatically within a few seconds.",
          },
          {
            title: "Transparent cutout shows white borders",
            solution: "SnapImg's BiRefNet model applies anti-aliasing feathering to naturally blend foreground edges onto any background color.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "AI Photo Enhancer", href: "/enhance", desc: "Restore faces and upscale photos to 4K" },
          { name: "Convert to PNG", href: "/convertpng", desc: "Convert images to lossless transparent PNG" },
          { name: "Compress Images", href: "/compressimages", desc: "Shrink PNG cutouts without quality loss" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
        ]}
      />
    </div>
  );
}
