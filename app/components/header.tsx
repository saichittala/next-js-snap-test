"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  WandSparkles,
  Eraser,
  Image as ImageIcon,
  Camera,
  Zap,
  FileText,
  FileEdit,
  Scissors,
  Layers,
  Code2,
  Braces,
  Smartphone,
  Crop,
  Globe,
  Minimize2,
  QrCode,
  Stamp,
  UserCheck,
  EyeOff,
  Pipette,
  RotateCw,
  SlidersHorizontal,
} from "lucide-react";
import {
  SiteHeader,
  type SiteHeaderItem,
  type SiteHeaderVariant,
} from "@/components/arc/blocks/site-header/site-header";
import { useLanguage } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

interface HeaderProps {
  variant?: SiteHeaderVariant;
}

export default function Header({ variant = "mega" }: HeaderProps) {
  const pathname = usePathname();
  const { t } = useLanguage();

  // Determine current active section from pathname
  const currentSection = useMemo(() => {
    if (!pathname) return "";
    if (pathname === "/enhance" || pathname === "/removebg") {
      return "ai-tools";
    }
    if (
      pathname.startsWith("/image-tools") ||
      pathname === "/compressimages" ||
      pathname === "/convertpng" ||
      pathname === "/convertjpg" ||
      pathname === "/convertwebp"
    ) {
      return "image-tools";
    }
    if (
      pathname.startsWith("/pdf-tools") ||
      pathname === "/pdf-editor" ||
      pathname === "/convertpdf"
    ) {
      return "pdf-tools";
    }
    if (pathname.startsWith("/developer-tools") || pathname.startsWith("/developer")) {
      return "developer-tools";
    }
    if (pathname === "/all-tools") {
      return "all-tools";
    }
    return "";
  }, [pathname]);

  const navItems: SiteHeaderItem[] = [
    {
      value: "ai-tools",
      label: t("nav.aiStudio", "AI Studio"),
      links: [
        {
          label: t("tool.aiEnhancer", "AI Photo Enhancer"),
          description: "Studio-grade 4K face restoration & clarity",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/enhance",
        },
        {
          label: t("studio.tab.removebg.label", "Remove Background"),
          description: "Hair-level cutout with transparent PNG",
          icon: <Eraser size={18} className="tool-icon-svg" />,
          href: "/removebg",
        },
      ],
      feature: {
        title: "Precision AI Vision Engine",
        description: "Neural studio processing",
        href: "/enhance",
        icon: <WandSparkles size={17} />,
        compact: true,
      },
    },
    {
      value: "image-tools",
      label: t("nav.imageTools", "Image Tools"),
      links: [
        {
          label: t("tool.compressImages", "Compress Images"),
          description: "Reduce JPG, PNG, and WebP up to 80%",
          icon: <Zap size={18} className="tool-icon-svg" />,
          href: "/compressimages",
        },
        {
          label: t("tool.convertPng", "Convert to PNG"),
          description: "Lossless transparent PNG export",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/convertpng",
        },
        {
          label: t("tool.convertJpg", "Convert to JPG"),
          description: "Universal lightweight JPEG format",
          icon: <Camera size={18} className="tool-icon-svg" />,
          href: "/convertjpg",
        },
        {
          label: t("tool.convertWebp", "Convert to WebP"),
          description: "Next-gen ultra-lightweight web graphics",
          icon: <Zap size={18} className="tool-icon-svg" />,
          href: "/convertwebp",
        },
        {
          label: t("tool.heicToJpg", "HEIC to JPG"),
          description: "Convert iPhone HEIC photos to JPG privately",
          icon: <Smartphone size={18} className="tool-icon-svg" />,
          href: "/image-tools/heic-to-jpg",
        },
        {
          label: t("tool.cropRotate", "Crop & Rotate"),
          description: "Frame with 1:1, 16:9 presets & rotate 90°",
          icon: <Crop size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-cropper",
        },
        {
          label: t("tool.imageResizer", "Image Resizer"),
          description: "Scale dimensions in pixels or percentages",
          icon: <Crop size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-resizer",
        },
        {
          label: t("tool.svgToPng", "SVG to PNG"),
          description: "Rasterize vector icons up to 8x resolution",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/image-tools/svg-to-png",
        },
        {
          label: t("tool.imageToSvg", "Image to SVG"),
          description: "Trace raster into scalable vector curves",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-to-svg",
        },
        {
          label: t("tool.faviconIco", "Favicon Generator"),
          description: "Multi-size favicon.ico & PWA icon packs",
          icon: <Globe size={18} className="tool-icon-svg" />,
          href: "/image-tools/favicon-generator",
        },
        {
          label: t("tool.passportPhoto", "Passport Photo Maker"),
          description: "2×2 in, 35×45mm & 4×6 print sheets",
          icon: <UserCheck size={18} className="tool-icon-svg" />,
          href: "/image-tools/passport-photo-maker",
        },
        {
          label: t("tool.watermarkImage", "Watermark Image"),
          description: "Add custom text or logo watermarks",
          icon: <Stamp size={18} className="tool-icon-svg" />,
          href: "/image-tools/watermark-image",
        },
        {
          label: t("tool.blurPixelate", "Blur & Pixelate"),
          description: "Hide faces, text & sensitive details",
          icon: <EyeOff size={18} className="tool-icon-svg" />,
          href: "/image-tools/blur-image",
        },
        {
          label: t("tool.colorPicker", "Color Picker"),
          description: "Pick HEX, RGB, HSL & color palettes",
          icon: <Pipette size={18} className="tool-icon-svg" />,
          href: "/image-tools/color-picker",
        },
        {
          label: t("tool.cssFilterGenerator", "CSS Filter Generator"),
          description: "Live image filters & CSS/Tailwind export",
          icon: <SlidersHorizontal size={18} className="tool-icon-svg" />,
          href: "/image-tools/css-filter-generator",
        },
      ],
      feature: {
        title: "Complete Image Suite",
        description: "20+ tools to compress, convert, crop, and vectorize",
        href: "/image-tools",
        icon: <ImageIcon size={19} />,
      },
    },
    {
      value: "pdf-tools",
      label: t("nav.pdfTools", "PDF Tools"),
      links: [
        {
          label: t("tool.pdfEditor", "PDF Editor"),
          description: "Edit text, match fonts, annotate & digitally sign",
          icon: <FileEdit size={18} className="tool-icon-svg" />,
          href: "/pdf-editor",
        },
        {
          label: t("tool.compressPdf", "Compress PDF"),
          description: "Shrink PDF file sizes up to 80% locally",
          icon: <Minimize2 size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/compress-pdf",
        },
        {
          label: t("tool.mergePdf", "Merge PDF"),
          description: "Combine multiple PDF documents into one",
          icon: <Layers size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/merge-pdf",
        },
        {
          label: t("tool.splitPdf", "Split PDF"),
          description: "Extract page ranges or separate all pages",
          icon: <Scissors size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/split-pdf",
        },
        {
          label: t("tool.rotatePdf", "Rotate PDF"),
          description: "Rotate pages 90° or 180° permanently",
          icon: <RotateCw size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/rotate-pdf",
        },
        {
          label: t("tool.pdfToJpg", "PDF to JPG"),
          description: "Rasterize pages to 300 DPI JPG images",
          icon: <Camera size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/pdf-to-jpg",
        },
        {
          label: t("tool.pdfToPng", "PDF to PNG"),
          description: "Extract lossless transparent PNG pages",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/pdf-to-png",
        },
        {
          label: t("tool.pdfToJson", "PDF to JSON"),
          description: "Extract structured text, lines & metadata",
          icon: <Braces size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/pdf-to-json",
        },
        {
          label: t("tool.imagesToPdf", "Image to PDF"),
          description: "Compile photos into a clean PDF document",
          icon: <FileText size={18} className="tool-icon-svg" />,
          href: "/convertpdf",
        },
      ],
      feature: {
        title: t("footer.allPdfTools", "All PDF Tools"),
        description: "Edit, merge, split, and convert PDF documents",
        href: "/pdf-tools",
        icon: <FileText size={19} />,
      },
    },
    {
      value: "developer-tools",
      label: t("nav.devTools", "Dev Tools"),
      links: [
        {
          label: "Developer API & Keys",
          description: "REST API, API keys, usage analytics & docs",
          icon: <Braces size={18} className="tool-icon-svg" />,
          href: "/developer",
        },
        {
          label: t("tool.qrGenerator", "QR Code Generator"),
          description: "Create PNG & SVG QR codes for URLs & Wi-Fi",
          icon: <QrCode size={18} className="tool-icon-svg" />,
          href: "/developer-tools/qr-code-generator",
        },
        {
          label: t("tool.jsonFormatter", "JSON Formatter"),
          description: "Beautify, minify, and validate JSON syntax",
          icon: <Code2 size={18} className="tool-icon-svg" />,
          href: "/developer-tools/json-formatter",
        },
        {
          label: t("tool.base64Encoder", "Base64 Encoder"),
          description: "Two-way UTF-8 text and binary encoder/decoder",
          icon: <Code2 size={18} className="tool-icon-svg" />,
          href: "/developer-tools/base64-encoder",
        },
        {
          label: t("tool.imageToBase64", "Image to Base64"),
          description: "Generate inline Data URIs and HTML img tags",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-to-base64",
        },
      ],
      feature: {
        title: t("bento.devTools", "Developer Utilities"),
        description: "QR codes, JSON formatting, and Base64 tools",
        href: "/developer-tools",
        icon: <Code2 size={17} />,
        compact: true,
      },
    },
  ];

  return (
    <SiteHeader
      variant={variant}
      current={currentSection}
      brand={{
        name: "",
        href: "/",
        mark: (
          <Image
            src="/img/logo.svg"
            alt="SnapIMG - Free Online Image Compression and Conversion Tool"
            width={127}
            height={32}
            priority
            className="header-brand-logo"
          />
        ),
      }}
      items={navItems}
      extraActions={<LanguageSwitcher />}
      secondaryAction={{
        label: t("nav.allTools", "All Tools"),
        href: "/all-tools",
      }}
      primaryAction={null}
      sticky={true}
      className="header-site"
    />
  );
}
