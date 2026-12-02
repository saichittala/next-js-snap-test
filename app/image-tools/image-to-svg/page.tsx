import type { Metadata } from "next";
import ImageToSvgClient from "./ImageToSvgClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Image to SVG Converter — 100% Accurate Vectorizer | SnapImg",
  description:
    "Convert PNG, JPG, and WebP images to scalable SVG vector files for free. High-precision Bézier curve fitting with smooth corners, color palette clustering, and zero cloud uploads.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/image-to-svg",
  },
  keywords: [
    "image to svg",
    "convert image to svg",
    "png to svg",
    "jpg to svg",
    "vectorizer online",
    "raster to vector",
    "image to svg converter",
    "bitmap to vector",
    "convert picture to svg",
    "smooth corner svg trace"
  ],
  openGraph: {
    title: "Free Image to SVG Converter — 100% Accurate Vectorizer | SnapImg",
    description: "Convert PNG, JPG, and WebP images to scalable SVG vector graphics with ultra-smooth Bézier curves directly in your browser.",
    url: "https://snapimg.site/image-tools/image-to-svg",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Image to SVG Vectorizer",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser raster image to SVG vectorizer with sub-pixel curve fitting and corner preservation.",
};

const FAQ_ITEMS = [
  {
    q: "How does the Image to SVG vectorizer achieve smooth corners and edges?",
    a: "The vectorizer performs contour tracing followed by sub-pixel quadratic Bézier curve fitting. It applies adaptive corner threshold detection so orthogonal and sharp angles stay razor-sharp while curves and arches are smoothed into continuous mathematical splines without stair-stepping pixelation.",
  },
  {
    q: "What types of images vectorize best?",
    a: "Logos, brand icons, line art, silhouettes, typography, stickers, and flat illustrations yield perfect, clean vector paths. For photos, the color palette clustering breaks the image into smooth artistic vector layers.",
  },
  {
    q: "Can I adjust the number of color layers or create black & white silhouettes?",
    a: "Yes. In the sidebar settings, you can switch between Color Palette mode (2 to 48 colors) and Silhouette mode (pure high-contrast vector paths ideal for laser cutting, vinyl cutters, and logos).",
  },
  {
    q: "Are my photos or confidential graphics uploaded to any cloud server?",
    a: "Never. The entire vectorization engine runs 100% locally inside your web browser using HTML5 Canvas and client-side vector algorithms. No images or vector paths are ever transmitted over the network.",
  },
  {
    q: "Can the downloaded SVG file be edited in Figma, Illustrator, or Inkscape?",
    a: "Yes. The generated SVGs adhere to standard W3C SVG 1.1 specifications with clean <path> elements, viewBox coordinates, and hex/rgb color fills that can be freely edited, recolored, or animated in Figma, Adobe Illustrator, Inkscape, or CSS.",
  },
];

export default function ImageToSvgPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Image to SVG Converter</h1>
        <p className="tool-hero-desc">
          Convert PNG, JPG, and WebP images into clean, scalable SVG vector graphics with smooth Bézier curves and sharp corner preservation.
        </p>
      </div>

      <ImageToSvgClient />

      <ToolSeoContent
        toolName="Image to SVG Vectorizer"
        category="Image Tools"
        description="Transform low-resolution raster images (PNG, JPEG, WebP) into mathematically infinite, infinitely scalable SVG vectors with smooth edges and precise geometric corner preservation."
        inputFormats={["PNG", "JPG", "JPEG", "WebP"]}
        outputFormats={["SVG (Scalable Vector Graphics)"]}
        maxFileSize="25 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Drop or select your raster PNG, JPG, or WebP picture.",
          },
          {
            step: "Step 2",
            instruction: "Adjust Corner Sharpness, Curve Simplification, and Color Layers in the sidebar.",
          },
          {
            step: "Step 3",
            instruction: "Preview the vector paths instantly and click 'Download Vector SVG' or copy the raw SVG code.",
          },
        ]}
        features={[
          "Sub-Pixel Bézier Curve Fitting for ultra-smooth contours without jagged pixel stairs",
          "Adaptive Corner Detection preserving orthogonal sharp corners on logos and icons",
          "Multi-layer color quantization and high-contrast B&W silhouette tracing modes",
          "100% Client-Side Privacy: zero server uploads, zero telemetry",
          "Figma, Adobe Illustrator, and Inkscape compatible standard SVG 1.1 export",
        ]}
        specifications={[
          { label: "Curve Approximation", value: "Sub-pixel Quadratic Spline Fitting" },
          { label: "Corner Detection", value: "Adaptive Orthogonal Angle Detection" },
          { label: "Color Palette", value: "2 to 48 Quantized Color Layers" },
          { label: "Export Standard", value: "W3C SVG 1.1 with Responsive viewBox" },
          { label: "Client Privacy", value: "100% In-Browser Execution" },
        ]}
        useCases={[
          {
            title: "Logo & Icon Vectorization",
            desc: "Convert low-res pixelated raster logos and icons into infinitely scalable SVG assets for production apps.",
          },
          {
            title: "Laser Cutting & CNC Plotters",
            desc: "Generate continuous vector boundary outlines and silhouettes ideal for Cricut, vinyl cutters, and CNC machines.",
          },
          {
            title: "Illustrations & Digital Art",
            desc: "Posterize hand drawings, stickers, and sketches into layered clean vector artwork ready for styling.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "SVG to PNG Rasterizer",
            href: "/image-tools/svg-to-png",
            desc: "Rasterize vector SVGs back into high-DPI transparent PNGs.",
          },
          {
            name: "Image Resizer",
            href: "/image-tools/image-resizer",
            desc: "Scale raster image pixel dimensions with bicubic interpolation.",
          },
          {
            name: "Convert to WebP",
            href: "/convertwebp",
            desc: "Convert heavy photos into modern lightweight WebP format.",
          },
        ]}
      />
    </div>
  );
}
