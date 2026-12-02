import type { Metadata } from "next";
import ImageCropperClient from "./ImageCropperClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Online Image Cropper & Rotator — Crop, Rotate & Flip | SnapImg",
  description:
    "Crop, rotate, and flip images online for free. Choose preset aspect ratios (1:1, 16:9, 4:3, 9:16, 4:5) and export PNG, JPG, or WebP with zero server uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/image-cropper",
  },
  keywords: [
    "crop image online",
    "image cropper",
    "rotate image online",
    "flip image online",
    "free photo cropper",
    "1:1 square image crop",
    "16:9 image crop",
  ],
  openGraph: {
    title: "Free Online Image Cropper & Rotator — Crop, Rotate & Flip | SnapImg",
    description: "Interactive in-browser image cropper, rotator, and flipper with aspect ratio presets.",
    url: "https://snapimg.site/image-tools/image-cropper",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image Cropper & Rotator",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser image cropping, rotation, and flipping tool with aspect ratio presets.",
};

const FAQ_ITEMS = [
  {
    q: "What aspect ratios are supported for cropping?",
    a: "You can crop freely at any custom dimension or lock to popular social and web presets: 1:1 (profile & square posts), 16:9 (YouTube & widescreen), 4:3, 9:16 (Stories & Reels), and 4:5 (Instagram portrait).",
  },
  {
    q: "Can I rotate and flip images before cropping?",
    a: "Yes. Rotate 90° left or right and flip horizontally or vertically at any time, then adjust your crop area on the transformed preview.",
  },
  {
    q: "Are my photos uploaded to a server?",
    a: "Never. All cropping, rotation, and export run locally in your browser using HTML5 Canvas.",
  },
];

export default function ImageCropperPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Crop, Rotate &amp; Flip Images Online</h1>
        <p className="tool-hero-desc">
          Frame your photos with interactive aspect ratio presets, rotate 90°, flip, and export to PNG, JPG, or WebP with 100% browser privacy.
        </p>
      </div>

      <ImageCropperClient />

      <ToolSeoContent
        toolName="Image Cropper & Rotator"
        category="Image Tools"
        description="Interactive client-side image cropper, rotator, and flipper with exact pixel dimensions and preset aspect ratios."
        inputFormats={["JPG", "PNG", "WebP", "AVIF", "GIF", "SVG"]}
        outputFormats={["PNG", "JPG", "WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Upload any image by clicking or dragging it into the dropzone above.",
          },
          {
            step: "Step 2",
            instruction: "Drag the crop frame or corner handles, choose an aspect ratio preset, and rotate or flip as needed.",
          },
          {
            step: "Step 3",
            instruction: "Select PNG, JPG, or WebP and click Apply Crop & Export to download.",
          },
        ]}
        features={[
          {
            title: "Social & Video Presets",
            description: "One-click 1:1, 16:9, 4:3, 9:16, and 4:5 aspect ratio locks plus freehand cropping.",
          },
          {
            title: "Rotate & Mirror",
            description: "Fix sideways phone photos with 90° rotation and horizontal/vertical flip.",
          },
          {
            title: "Zero Quality Compromise",
            description: "Crops at full native pixel resolution before exporting in your chosen format.",
          },
        ]}
        useCases={[
          {
            title: "Profile Avatars & Thumbnails",
            description: "Crop portraits to crisp 1:1 squares or 16:9 YouTube thumbnails.",
          },
          {
            title: "Fixing Sideways Photos",
            description: "Rotate and straighten scanned documents or camera uploads.",
          },
          {
            title: "E-Commerce Product Framing",
            description: "Center products cleanly before compressing or removing backgrounds.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "Image Resizer",
            description: "Scale exact pixel width and height after cropping.",
            href: "/image-tools/image-resizer",
          },
          {
            name: "Image Compressor",
            description: "Reduce cropped file size without visible quality loss.",
            href: "/compressimages",
          },
          {
            name: "Background Remover",
            description: "Isolate subjects onto a transparent PNG background.",
            href: "/removebg",
          },
        ]}
      />
    </div>
  );
}
