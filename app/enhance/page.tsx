import type { Metadata } from "next";
import EnhanceClient from "./EnhanceClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "AI Photo Enhancer & 4K Upscaler — Remini-Grade Restoration | SnapIMG",
  description:
    "Restore old photos, enhance facial details, upscale 2x and 4x up to 4K, denoise, and deblur images with SnapImg's neural AI Photo Studio. Fast, free, and cross-device compatible.",
  alternates: {
    canonical: "https://snapimg.site/enhance",
  },
  keywords: [
    "AI photo enhancer",
    "image upscaler",
    "face restoration",
    "GFPGAN",
    "Real-ESRGAN",
    "Remini alternative",
    "old photo restoration",
    "4K image enhancer",
    "photo denoiser",
    "deblur image"
  ],
  openGraph: {
    title: "AI Photo Enhancer & 4K Upscaler | SnapIMG",
    description: "Remini-grade AI photo enhancement, face restoration, and 4K upscaling online for free.",
    url: "https://snapimg.site/enhance",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg AI Photo Enhancer",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "AI photo enhancer and upscaler restoring facial details, micro-textures, and high-frequency resolution.",
};

const FAQ_ITEMS = [
  {
    q: "How does the AI Photo Enhancer restore faces and details?",
    a: "SnapImg employs generative adversarial networks (GANs) and neural super-resolution models (GFPGAN and Real-ESRGAN). Rather than simply stretching pixels, the model synthesizes natural skin textures, pupil reflections, hair strands, and removes digital noise and compression blur.",
  },
  {
    q: "Does it work on mobile devices and older computers?",
    a: "Yes. SnapImg features a dual-mode engine: high-performance neural servers where available, backed by an instant client-side canvas fallback pipeline that works across every smartphone, tablet, and desktop browser.",
  },
  {
    q: "What image formats and file sizes can I enhance?",
    a: "SnapImg supports JPG, PNG, and WebP images up to 30MB. You can enhance portraits, vintage family photographs, scanned pictures, and low-res social media screenshots.",
  },
  {
    q: "Is my personal photograph kept private?",
    a: "Yes. Images processed through our local engine never leave your device. Jobs processed through neural acceleration are cleared from temporary GPU memory immediately after synthesis, with zero permanent storage.",
  },
];

export default function EnhancePage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">AI Photo Enhancer &amp; 4K Upscaler</h1>
        <p className="tool-hero-desc">
          Restore blurred faces, eliminate compression artifacts, and upscale photos to crystal-clear 4K resolution. Remini-grade AI restoration right in your browser.
        </p>
      </div>

      <EnhanceClient />

      <ToolSeoContent
        toolName="AI Photo Enhancer"
        category="AI Studio"
        description="Deep neural network photo restoration studio delivering Remini-grade facial synthesis, 2x/4x super-resolution upscaling, deblurring, and noise removal."
        inputFormats={["JPG", "JPEG", "PNG", "WebP"]}
        outputFormats={["High-Definition PNG", "Enhanced JPG"]}
        maxFileSize="30 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop your portrait, vintage family photo, or blurry image into the enhancer studio.",
          },
          {
            step: "Step 2",
            instruction: "Choose your enhancement mode (AI Enhancer, Face Restore, 2x Upscale, 4x Upscale, Old Photo, Deblur).",
          },
          {
            step: "Step 3",
            instruction: "Use the interactive Before/After comparison slider to inspect restored micro-details, then download your 4K image.",
          },
        ]}
        features={[
          "Neural face restoration synthesizing authentic skin texture, eye catchlights, and sharp eyelashes",
          "Real-ESRGAN super-resolution upscaling images 2x and 4x up to 4K without pixelation",
          "Advanced deblur and denoise filters removing low-light sensor grain and motion blur",
          "Universal fallback engine ensuring 100% reliable processing on all mobile devices and desktops",
        ]}
        specifications={[
          { label: "AI Models", value: "GFPGAN Face Restorer & Real-ESRGAN 4K Super-Resolution" },
          { label: "Max Resolution", value: "Up to 4096 x 4096 pixels (4K UHD)" },
          { label: "Processing Latency", value: "Typically 1.5s - 4.5s per image" },
          { label: "Device Support", value: "Universal Desktop, iPhone, iPad, & Android" },
          { label: "Pricing", value: "Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "Vintage Family Photo Restoration",
            desc: "Breathe new life into scratched, faded, and low-resolution scanned historical photographs from decades past.",
          },
          {
            title: "Professional Headshots & Avatars",
            desc: "Enhance LinkedIn profile pictures, resume headshots, and corporate team photos to professional studio quality.",
          },
          {
            title: "E-Commerce & Product Photography",
            desc: "Upscale supplier product pictures into crisp, high-resolution zoomable assets for Shopify storefronts.",
          },
          {
            title: "Social Media & Mobile Snaps",
            desc: "Remove compression artifacts from WhatsApp and Instagram photo shares before printing or framing.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Enhancement takes longer than usual",
            solution: "During peak network usage or on mobile data, our system seamlessly falls back to fast client-side canvas enhancement to ensure zero failed requests.",
          },
          {
            title: "Face looks over-smoothed",
            solution: "Lower the 'Enhancement Strength' slider to 70%–80% in the right tuning panel to maintain natural skin pores.",
          },
          {
            title: "Input image file is rejected",
            solution: "Ensure your file is in JPG, PNG, or WebP format and under 30MB. For RAW camera files, export as JPG first.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Remove Background", href: "/removebg", desc: "Cut out portrait backgrounds with neural precision" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
          { name: "Compress Images", href: "/compressimages", desc: "Reduce file sizes without losing clarity" },
          { name: "Convert to WebP", href: "/convertwebp", desc: "Convert photos to ultra-fast modern WebP" },
        ]}
      />
    </div>
  );
}
