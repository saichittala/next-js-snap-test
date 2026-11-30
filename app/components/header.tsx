"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Eraser,
  Image as ImageIcon,
  Camera,
  Zap,
  FileText,
  FileEdit,
  Scissors,
  Layers,
  Code2,
} from "lucide-react";
import {
  SiteHeader,
  type SiteHeaderItem,
  type SiteHeaderVariant,
} from "@/components/arc/blocks/site-header/site-header";

interface HeaderProps {
  variant?: SiteHeaderVariant;
}

export default function Header({ variant = "mega" }: HeaderProps) {
  const pathname = usePathname();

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
    if (pathname.startsWith("/developer-tools")) {
      return "developer-tools";
    }
    if (pathname.startsWith("/guides")) {
      return "guides";
    }
    if (pathname === "/all-tools") {
      return "all-tools";
    }
    return "";
  }, [pathname]);

  const navItems: SiteHeaderItem[] = [
    {
      value: "ai-tools",
      label: "AI Studio",
      links: [
        {
          label: "AI Photo Enhancer",
          description: "Studio-grade 4K face restoration & clarity",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/enhance",
        },
        {
          label: "Remove Background",
          description: "Hair-level cutout with transparent PNG",
          icon: <Eraser size={18} className="tool-icon-svg" />,
          href: "/removebg",
        },
      ],
      feature: {
        title: "Precision AI Vision Engine",
        description: "Neural studio processing",
        href: "/enhance",
      },
    },
    {
      value: "image-tools",
      label: "Image Tools",
      links: [
        {
          label: "Compress Images",
          description: "Reduce JPG, PNG, and WebP up to 80%",
          icon: <Zap size={18} className="tool-icon-svg" />,
          href: "/compressimages",
        },
        {
          label: "Convert to PNG",
          description: "Lossless transparent PNG export",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/convertpng",
        },
        {
          label: "Convert to JPG",
          description: "Universal lightweight JPEG format",
          icon: <Camera size={18} className="tool-icon-svg" />,
          href: "/convertjpg",
        },
        {
          label: "Convert to WebP",
          description: "Next-gen ultra-lightweight web graphics",
          icon: <Zap size={18} className="tool-icon-svg" />,
          href: "/convertwebp",
        },
        {
          label: "Image Resizer",
          description: "Scale dimensions in pixels or percentages",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-resizer",
        },
        {
          label: "SVG to PNG",
          description: "Rasterize vector icons up to 8x resolution",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/image-tools/svg-to-png",
        },
        {
          label: "Image to SVG",
          description: "Trace raster into scalable vector curves",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-to-svg",
        },
      ],
      feature: {
        title: "Complete Image Suite",
        description: "Explore all in-browser image optimization utilities",
        href: "/image-tools",
      },
    },
    {
      value: "pdf-tools",
      label: "PDF Tools",
      links: [
        {
          label: "PDF Editor",
          description: "Edit text, match fonts, annotate & digitally sign",
          icon: <FileEdit size={18} className="tool-icon-svg" />,
          href: "/pdf-editor",
        },
        {
          label: "Merge PDF",
          description: "Combine multiple PDF documents into one",
          icon: <Layers size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/merge-pdf",
        },
        {
          label: "Split PDF",
          description: "Extract page ranges or separate all pages",
          icon: <Scissors size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/split-pdf",
        },
        {
          label: "PDF to JPG",
          description: "Rasterize pages to 300 DPI JPG images",
          icon: <Camera size={18} className="tool-icon-svg" />,
          href: "/pdf-tools/pdf-to-jpg",
        },
        {
          label: "Image to PDF",
          description: "Compile photos into a clean PDF document",
          icon: <FileText size={18} className="tool-icon-svg" />,
          href: "/convertpdf",
        },
      ],
      feature: {
        title: "Zero-Knowledge PDF Hub",
        description: "100% client-side document processing with zero uploads",
        href: "/pdf-tools",
      },
    },
    {
      value: "developer-tools",
      label: "Dev Tools",
      links: [
        {
          label: "JSON Formatter",
          description: "Beautify, minify, and validate JSON syntax",
          icon: <Code2 size={18} className="tool-icon-svg" />,
          href: "/developer-tools/json-formatter",
        },
        {
          label: "Base64 Encoder",
          description: "Two-way UTF-8 text and binary encoder/decoder",
          icon: <Code2 size={18} className="tool-icon-svg" />,
          href: "/developer-tools/base64-encoder",
        },
        {
          label: "Image to Base64",
          description: "Generate inline Data URIs and HTML img tags",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/image-tools/image-to-base64",
        },
      ],
    },
    {
      value: "guides",
      label: "Guides",
      href: "/guides",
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
      secondaryAction={null}
      primaryAction={{
        label: "All Tools",
        href: "/all-tools",
      }}
      sticky={true}
      className="header-site"
    />
  );
}
