import type { Metadata } from "next";
import Link from "next/link";
import { ImageIcon, Camera, Zap, Crop, Layers, Minimize2, Sparkles, Smartphone, Globe, SlidersHorizontal } from "lucide-react";

export const metadata: Metadata = {
  title: "Free Online Image Tools & Converters | SnapImg",
  description:
    "Compress, convert, and optimize images online for free. Convert JPG, PNG, WebP, SVG, and resize images with zero server uploads and 100% privacy.",
  alternates: {
    canonical: "https://snapimg.site/image-tools",
  },
  openGraph: {
    title: "Free Online Image Tools & Converters | SnapImg",
    description: "Compress, convert, and optimize images online for free with SnapImg.",
    url: "https://snapimg.site/image-tools",
    siteName: "SnapIMG",
    type: "website",
  },
};

const TOOLS = [
  {
    title: "Image Compressor",
    desc: "Compress PNG, JPG, and WebP files with precision quality controls and instant bulk ZIP downloads.",
    href: "/compressimages",
    icon: <Minimize2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to PNG",
    desc: "Convert JPG, WebP, and GIF images to high-fidelity 24-bit lossless PNG format with transparent backgrounds.",
    href: "/convertpng",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to JPG",
    desc: "Transform PNG, WebP, SVG, and other graphic formats into lightweight, standard JPEG images.",
    href: "/convertjpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to WebP",
    desc: "Generate modern WebP images with superior compression and full transparency support for fast web delivery.",
    href: "/convertwebp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to PNG Converter",
    desc: "Lossless conversion of JPG photos to PNG format, ideal for graphics editing and transparency addition.",
    href: "/image-tools/jpg-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "PNG to JPG Converter",
    desc: "Quickly convert transparent or uncompressed PNG files into compact JPG files for faster sharing.",
    href: "/image-tools/png-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to WebP Converter",
    desc: "Convert heavy JPG photos into lightweight Google WebP images for optimal SEO and Core Web Vitals.",
    href: "/image-tools/jpg-to-webp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "PNG to WebP Converter",
    desc: "Shrink PNG graphics into fast-loading WebP images while preserving full alpha transparency.",
    href: "/image-tools/png-to-webp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "WebP to PNG Converter",
    desc: "Convert downloaded WebP images into lossless PNG files with transparent backgrounds preserved.",
    href: "/image-tools/webp-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "WebP to JPG Converter",
    desc: "Turn WebP images into universal, lightweight JPEG photos accepted across every app and portal.",
    href: "/image-tools/webp-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "HEIC to JPG Converter",
    desc: "Convert iPhone HEIC and HEIF photos into standard JPG images privately in your browser.",
    href: "/image-tools/heic-to-jpg",
    icon: <Smartphone size={20} className="tool-icon-svg" />,
  },
  {
    title: "HEIC to PNG Converter",
    desc: "Decode Apple HEIC and HEIF images into lossless 24-bit PNG files with zero server uploads.",
    href: "/image-tools/heic-to-png",
    icon: <Smartphone size={20} className="tool-icon-svg" />,
  },
  {
    title: "AVIF to JPG Converter",
    desc: "Convert modern .avif web downloads into universal JPEG files in one click.",
    href: "/image-tools/avif-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "AVIF to PNG Converter",
    desc: "Turn AVIF images into lossless PNG assets while keeping alpha transparency.",
    href: "/image-tools/avif-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image Cropper & Rotator",
    desc: "Interactive cropper with 1:1, 16:9, 4:3, and 9:16 presets plus 90° rotation and flip.",
    href: "/image-tools/image-cropper",
    icon: <Crop size={20} className="tool-icon-svg" />,
  },
  {
    title: "Favicon & ICO Generator",
    desc: "Generate multi-size favicon.ico, Apple Touch Icon, and PWA app icon ZIP packs locally.",
    href: "/image-tools/favicon-generator",
    icon: <Globe size={20} className="tool-icon-svg" />,
  },
  {
    title: "SVG to PNG Rasterizer",
    desc: "Render XML-based SVG vector graphics into pixel-crisp PNG images at customizable dimensions.",
    href: "/image-tools/svg-to-png",
    icon: <Layers size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image to SVG Vectorizer",
    desc: "Convert PNG, JPG, and WebP into crisp scalable SVG vectors with smooth Bézier curves and sharp corners.",
    href: "/image-tools/image-to-svg",
    icon: <Sparkles size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image Resizer",
    desc: "Scale image dimensions in pixels or percentages with aspect ratio lock and high-quality filtering.",
    href: "/image-tools/image-resizer",
    icon: <Crop size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image to Base64 Encoder",
    desc: "Encode your image into a Data URI base64 string for direct inline embedding in HTML/CSS.",
    href: "/image-tools/image-to-base64",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "CSS Filter Generator",
    desc: "Tune brightness, contrast, saturate, blur, sepia, and drop-shadow with live preview and CSS/Tailwind export.",
    href: "/image-tools/css-filter-generator",
    icon: <SlidersHorizontal size={20} className="tool-icon-svg" />,
  },
];

export default function ImageToolsHubPage() {
  return (
    <article className="hub-page-container">
      <header className="doc-header">
        <h1>Free Online Image Tools & Converters</h1>
        <p className="tool-header-desc">
          Compress, resize, vectorize, and convert JPG, PNG, WebP, and SVG images online for free.
        </p>
      </header>

      <section className="doc-section">
        <div className="hub-section-header">
          <h2 className="hub-section-title">Image Tools & Converters</h2>
          <Link href="/all-tools" className="text-link hub-section-link">
            View All Tools
          </Link>
        </div>
        <div className="grid-hub-cards">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="hub-tool-card"
            >
              <div>
                <div className="hub-card-icon-bar">
                  <div className="hub-card-icon-box">
                    {tool.icon}
                  </div>
                </div>
                <h3 className="hub-card-title">
                  {tool.title}
                </h3>
                <p className="hub-card-desc">
                  {tool.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="doc-section doc-section-divided">
        <div className="hub-section-header">
          <h2 className="hub-section-title">Educational Image Guides</h2>
        </div>
        <div className="grid-2-col">
          <Link href="/guides/image-format-guide" className="guide-link-card">
            <h4>Image Format Guide: JPG vs PNG vs WebP vs AVIF</h4>
            <p>Discover when to choose lossy JPEG, transparent PNG, or modern WebP for web performance.</p>
          </Link>
          <Link href="/guides/image-optimization-guide" className="guide-link-card">
            <h4>Website Image Optimization Guide</h4>
            <p>Actionable strategies to boost Google PageSpeed scores, reduce bounce rates, and improve SEO.</p>
          </Link>
        </div>
      </section>
    </article>
  );
}
