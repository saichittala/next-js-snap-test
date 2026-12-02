import type { Metadata } from "next";
import Link from "next/link";
import {
  Sparkles,
  Eraser,
  ImageIcon,
  Camera,
  Zap,
  FileText,
  FileEdit,
  Code2,
  Minimize2,
  Crop,
  Layers,
  FilePlus2,
  FileMinus2,
  Braces,
  Globe,
  Smartphone,
  QrCode,
  Stamp,
  UserCheck,
  EyeOff,
  Pipette,
  RotateCw,
  SlidersHorizontal,
} from "lucide-react";

export const metadata: Metadata = {
  title: "All Free Online Tools Directory | SnapImg",
  description:
    "Explore the complete suite of SnapImg free tools: AI Photo Enhancer, Background Remover, Image Converters (JPG, PNG, WebP), PDF Editor, and Developer Utilities.",
  alternates: {
    canonical: "https://snapimg.site/all-tools",
  },
  openGraph: {
    title: "All Free Online Tools Directory | SnapImg",
    description: "Explore the complete suite of SnapImg free image, PDF, and developer tools.",
    url: "https://snapimg.site/all-tools",
    siteName: "SnapIMG",
    type: "website",
  },
};

interface ToolCard {
  title: string;
  desc: string;
  href: string;
  icon: React.ReactNode;
}

const AI_TOOLS: ToolCard[] = [
  {
    title: "AI Photo Enhancer",
    desc: "Studio-grade facial restoration, texture sharpening, and 2×/4× super-resolution upscaling.",
    href: "/enhance",
    icon: <Sparkles size={20} className="tool-icon-svg" />,
  },
  {
    title: "Background Remover",
    desc: "High-precision hair-level alpha matting with instant transparent PNG export.",
    href: "/removebg",
    icon: <Eraser size={20} className="tool-icon-svg" />,
  },
];

const IMAGE_TOOLS: ToolCard[] = [
  {
    title: "Compress Images",
    desc: "Ultra-fast customizable JPEG, PNG, and WebP compression with zero quality compromise.",
    href: "/compressimages",
    icon: <Minimize2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to PNG",
    desc: "Lossless conversion of JPG, WebP, GIF, and SVG images with full alpha transparency support.",
    href: "/convertpng",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to JPG",
    desc: "Convert PNG, WebP, SVG, and camera formats to high-compatibility compressed JPEG format.",
    href: "/convertjpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert to WebP",
    desc: "Next-gen WebP conversion delivering 30%+ file size reduction for ultra-fast web loading speeds.",
    href: "/convertwebp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to PNG",
    desc: "Direct high-intent conversion from standard JPEG to lossless 24-bit PNG with transparency preservation.",
    href: "/image-tools/jpg-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "PNG to JPG",
    desc: "Cleanly convert transparent or high-res PNG graphics into optimized, small JPEG images.",
    href: "/image-tools/png-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "JPG to WebP",
    desc: "Compress standard JPEG photos into Google's lightweight next-gen WebP format.",
    href: "/image-tools/jpg-to-webp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "PNG to WebP",
    desc: "Convert transparent PNG graphics into lightweight WebP images while keeping alpha transparency.",
    href: "/image-tools/png-to-webp",
    icon: <Zap size={20} className="tool-icon-svg" />,
  },
  {
    title: "WebP to PNG",
    desc: "Turn saved WebP images into lossless 24-bit PNG files with transparent backgrounds intact.",
    href: "/image-tools/webp-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "WebP to JPG",
    desc: "Convert modern WebP downloads into universally supported compressed JPEG photos.",
    href: "/image-tools/webp-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "HEIC to JPG",
    desc: "Convert Apple iPhone HEIC and HEIF photos into universal JPG images privately in your browser.",
    href: "/image-tools/heic-to-jpg",
    icon: <Smartphone size={20} className="tool-icon-svg" />,
  },
  {
    title: "HEIC to PNG",
    desc: "Decode iPhone HEIC and HEIF photos into lossless 24-bit PNG images with zero uploads.",
    href: "/image-tools/heic-to-png",
    icon: <Smartphone size={20} className="tool-icon-svg" />,
  },
  {
    title: "AVIF to JPG",
    desc: "Convert next-gen AVIF image downloads into standard JPEG photos for universal compatibility.",
    href: "/image-tools/avif-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "AVIF to PNG",
    desc: "Convert AVIF images into lossless PNG files with full alpha transparency preservation.",
    href: "/image-tools/avif-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image Cropper & Rotator",
    desc: "Crop images with 1:1, 16:9, 4:3, and 9:16 presets, rotate 90°, and flip horizontally or vertically.",
    href: "/image-tools/image-cropper",
    icon: <Crop size={20} className="tool-icon-svg" />,
  },
  {
    title: "Favicon & ICO Generator",
    desc: "Create multi-size favicon.ico, Apple Touch Icon, and PWA app icon packs in one click.",
    href: "/image-tools/favicon-generator",
    icon: <Globe size={20} className="tool-icon-svg" />,
  },
  {
    title: "SVG to PNG Rasterizer",
    desc: "Render scalable SVG vectors into crisp high-resolution PNG images at any custom dimension.",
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
    desc: "Quickly scale image width and height with aspect ratio lock and high-quality interpolation.",
    href: "/image-tools/image-resizer",
    icon: <Crop size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image to Base64",
    desc: "Encode any image file into an inline Data URI string for HTML and CSS embedding.",
    href: "/image-tools/image-to-base64",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Passport Photo Maker",
    desc: "Create 300 DPI US 2×2\", UK/EU/India 35×45mm, and printable 4×6\" passport photo sheets locally.",
    href: "/image-tools/passport-photo-maker",
    icon: <UserCheck size={20} className="tool-icon-svg" />,
  },
  {
    title: "Watermark Image",
    desc: "Add customizable text or transparent logo watermarks with opacity, rotation, and tiled grid patterns.",
    href: "/image-tools/watermark-image",
    icon: <Stamp size={20} className="tool-icon-svg" />,
  },
  {
    title: "Blur & Pixelate Image",
    desc: "Redact faces, license plates, or private text using an interactive pixelate or blur brush.",
    href: "/image-tools/blur-image",
    icon: <EyeOff size={20} className="tool-icon-svg" />,
  },
  {
    title: "Image Color Picker",
    desc: "Sample exact pixel HEX, RGB, and HSL codes and extract dominant color palettes from any image.",
    href: "/image-tools/color-picker",
    icon: <Pipette size={20} className="tool-icon-svg" />,
  },
  {
    title: "CSS Filter Generator",
    desc: "Adjust all 10 CSS filter functions with live preview, presets, copyable CSS/Tailwind code, and image export.",
    href: "/image-tools/css-filter-generator",
    icon: <SlidersHorizontal size={20} className="tool-icon-svg" />,
  },
];

const PDF_TOOLS: ToolCard[] = [
  {
    title: "Full-Featured PDF Editor",
    desc: "Edit existing text with automatic font detection, sign documents, redact sensitive info, and draw.",
    href: "/pdf-editor",
    icon: <FileEdit size={20} className="tool-icon-svg" />,
  },
  {
    title: "Compress PDF",
    desc: "Reduce PDF file size up to 80% directly in your browser for email and portal upload limits.",
    href: "/pdf-tools/compress-pdf",
    icon: <Minimize2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Convert Images to PDF",
    desc: "Assemble multiple JPG, PNG, and WebP images into a single cohesive, high-resolution A4 PDF document.",
    href: "/convertpdf",
    icon: <FileText size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to JPG",
    desc: "Extract PDF pages into individual crisp 300 DPI JPEG image files.",
    href: "/pdf-tools/pdf-to-jpg",
    icon: <Camera size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to PNG",
    desc: "Render PDF documents into lossless PNG graphic assets with crystal-clear vector text.",
    href: "/pdf-tools/pdf-to-png",
    icon: <ImageIcon size={20} className="tool-icon-svg" />,
  },
  {
    title: "Merge PDF Documents",
    desc: "Combine multiple PDF files into one clean, ordered multi-page document in seconds.",
    href: "/pdf-tools/merge-pdf",
    icon: <FilePlus2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Split PDF Pages",
    desc: "Extract specific page ranges or split large multi-page PDF documents into individual files.",
    href: "/pdf-tools/split-pdf",
    icon: <FileMinus2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Rotate PDF Pages",
    desc: "Permanently rotate individual or all PDF pages 90° or 180° with zero quality loss.",
    href: "/pdf-tools/rotate-pdf",
    icon: <RotateCw size={20} className="tool-icon-svg" />,
  },
  {
    title: "PDF to JSON Converter",
    desc: "Extract per-page text, reading-order lines, coordinates, fonts, and metadata into clean JSON.",
    href: "/pdf-tools/pdf-to-json",
    icon: <Braces size={20} className="tool-icon-svg" />,
  },
];

const DEV_TOOLS: ToolCard[] = [
  {
    title: "QR Code Generator",
    desc: "Generate custom PNG and vector SVG QR codes for URLs, Wi-Fi networks, text, and email.",
    href: "/developer-tools/qr-code-generator",
    icon: <QrCode size={20} className="tool-icon-svg" />,
  },
  {
    title: "JSON Formatter & Validator",
    desc: "Prettify, minify, syntax-highlight, and validate JSON payloads with zero telemetry.",
    href: "/developer-tools/json-formatter",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
  {
    title: "Base64 Encoder & Decoder",
    desc: "Encode and decode raw strings, binary streams, and files with full UTF-8 support.",
    href: "/developer-tools/base64-encoder",
    icon: <Code2 size={20} className="tool-icon-svg" />,
  },
];

interface ToolCategory {
  title: string;
  tools: ToolCard[];
  countLabel?: string;
  categoryLink?: { href: string; label: string };
}

const TOOL_CATEGORIES: ToolCategory[] = [
  {
    title: "AI Studio Tools",
    tools: AI_TOOLS,
    countLabel: "2 Tools",
  },
  {
    title: "Image Tools & Converters",
    tools: IMAGE_TOOLS,
    categoryLink: { href: "/image-tools", label: "View Image Category" },
  },
  {
    title: "PDF Tools & Editors",
    tools: PDF_TOOLS,
    categoryLink: { href: "/pdf-tools", label: "View PDF Category" },
  },
  {
    title: "Developer Utilities",
    tools: DEV_TOOLS,
    categoryLink: { href: "/developer-tools", label: "View Developer Category" },
  },
];

export default function AllToolsPage() {
  return (
    <article className="hub-page-container">
      <header className="doc-header">
        <h1>All SnapImg Free Online Tools</h1>
        <p className="tool-header-desc">
          AI photo enhancement, image conversion, PDF editing, and developer utilities in one place.
        </p>
      </header>

      {TOOL_CATEGORIES.map((category, categoryIdx) => (
        <section
          key={category.title}
          className={categoryIdx === 0 ? "doc-section" : "doc-section doc-section-divided"}
        >
          <div className="hub-section-header">
            <h2 className="hub-section-title">{category.title}</h2>
            {category.categoryLink ? (
              <Link href={category.categoryLink.href} className="text-link hub-section-link">
                {category.categoryLink.label}
              </Link>
            ) : (
              category.countLabel && (
                <span className="hub-section-count">{category.countLabel}</span>
              )
            )}
          </div>
          <div className="grid-hub-cards">
            {category.tools.map((tool) => (
              <Link key={tool.href} href={tool.href} className="hub-tool-card">
                <div>
                  <div className="hub-card-icon-bar">
                    <div className="hub-card-icon-box">{tool.icon}</div>
                  </div>
                  <h3 className="hub-card-title">{tool.title}</h3>
                  <p className="hub-card-desc">{tool.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}
