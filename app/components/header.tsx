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
    if (pathname === "/compressimages") {
      return "compress";
    }
    if (pathname === "/pdf-editor") {
      return "pdf-editor";
    }
    if (
      pathname === "/convertpng" ||
      pathname === "/convertjpg" ||
      pathname === "/convertwebp" ||
      pathname === "/convertpdf"
    ) {
      return "convert";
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
          description: "Remini-grade 4K face restoration & clarity",
          icon: <Sparkles size={18} className="tool-icon-svg" />,
          href: "/enhance",
        },
        {
          label: "Remove Background",
          description: "BiRefNet hair-level cutout with transparent PNG",
          icon: <Eraser size={18} className="tool-icon-svg" />,
          href: "/removebg",
        },
      ],
      feature: {
        title: "BiRefNet & 4K AI Neural Engine",
        description: "Private in-browser & GPU neural models for instant photo upscaling and background removal.",
        href: "/enhance",
      },
    },
    {
      value: "compress",
      label: "Compress Images",
      href: "/compressimages",
    },
    {
      value: "pdf-editor",
      label: "PDF Editor",
      href: "/pdf-editor",
    },
    {
      value: "convert",
      label: "Convert",
      links: [
        {
          label: "Convert to PNG",
          description: "Lossless transparent PNG export",
          icon: <ImageIcon size={18} className="tool-icon-svg" />,
          href: "/convertpng",
        },
        {
          label: "Convert to JPG",
          description: "Compact web-optimized JPEG format",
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
          label: "Image to PDF",
          description: "Compile multiple images into a clean PDF document",
          icon: <FileText size={18} className="tool-icon-svg" />,
          href: "/convertpdf",
        },
        {
          label: "PDF Editor",
          description: "Edit text with font matching, sign & annotate",
          icon: <FileEdit size={18} className="tool-icon-svg" />,
          href: "/pdf-editor",
        },
      ],
      feature: {
        title: "Fast Batch Image Converter",
        description: "Transform JPG, PNG, and WebP in seconds with zero tracking and full privacy.",
        href: "/convertpng",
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
            style={{ height: "30px", width: "auto" }}
          />
        ),
      }}
      items={navItems}
      secondaryAction={{
        label: "Login",
        href: "#",
      }}
      primaryAction={{
        label: "Sign Up",
        href: "#",
      }}
      sticky={true}
    />
  );
}
