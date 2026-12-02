"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import {
  Sparkles,
  WandSparkles,
  Zap,
  Minimize2,
  Image as ImageIcon,
  Camera,
  Crop,
  Layers,
  FileEdit,
  Scissors,
  FileText,
  Code2,
  Braces,
  ArrowRight,
  ChevronRight,
  Smartphone,
  Globe,
  QrCode,
  Stamp,
  UserCheck,
  EyeOff,
  Pipette,
  RotateCw,
  SlidersHorizontal,
} from "lucide-react";

interface ToolItem {
  name: string;
  description?: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  fullWidth?: boolean;
}

interface ToolGroup {
  title: string;
  variant?: "featured" | "list";
  tools: ToolItem[];
}

const TOOL_GROUPS: ToolGroup[] = [
  {
    title: "AI Studio",
    variant: "featured",
    tools: [
      {
        name: "AI Photo Enhancer",
        description: "Upscale and enhance your photos",
        href: "/enhance",
        icon: WandSparkles,
      },
      {
        name: "Background Remover",
        description: "Remove background instantly",
        href: "/removebg",
        icon: Layers,
      },
    ],
  },
  {
    title: "Image Tools",
    variant: "list",
    tools: [
      { name: "Compress Images", href: "/compressimages", icon: Minimize2 },
      { name: "HEIC to JPG", href: "/image-tools/heic-to-jpg", icon: Smartphone },
      { name: "HEIC to PNG", href: "/image-tools/heic-to-png", icon: Smartphone },
      { name: "WebP to PNG", href: "/image-tools/webp-to-png", icon: ImageIcon },
      { name: "WebP to JPG", href: "/image-tools/webp-to-jpg", icon: Camera },
      { name: "Convert to WebP", href: "/convertwebp", icon: Zap },
      { name: "Convert to PNG", href: "/convertpng", icon: ImageIcon },
      { name: "Convert to JPG", href: "/convertjpg", icon: Camera },
      { name: "Crop & Rotate", href: "/image-tools/image-cropper", icon: Crop },
      { name: "Image Resizer", href: "/image-tools/image-resizer", icon: Crop },
      { name: "SVG to PNG", href: "/image-tools/svg-to-png", icon: Sparkles },
      { name: "Image to SVG", href: "/image-tools/image-to-svg", icon: Sparkles },
      { name: "Passport Photo", href: "/image-tools/passport-photo-maker", icon: UserCheck },
      { name: "Watermark Image", href: "/image-tools/watermark-image", icon: Stamp },
      { name: "Blur & Pixelate", href: "/image-tools/blur-image", icon: EyeOff },
      { name: "Color Picker", href: "/image-tools/color-picker", icon: Pipette },
      { name: "CSS Filter Generator", href: "/image-tools/css-filter-generator", icon: SlidersHorizontal },
    ],
  },
  {
    title: "PDF Tools",
    variant: "list",
    tools: [
      { name: "PDF Editor", href: "/pdf-editor", icon: FileEdit },
      { name: "Compress PDF", href: "/pdf-tools/compress-pdf", icon: Minimize2 },
      { name: "Merge PDF", href: "/pdf-tools/merge-pdf", icon: Layers },
      { name: "Split PDF", href: "/pdf-tools/split-pdf", icon: Scissors },
      { name: "Rotate PDF", href: "/pdf-tools/rotate-pdf", icon: RotateCw },
      { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", icon: Camera },
      { name: "PDF to PNG", href: "/pdf-tools/pdf-to-png", icon: ImageIcon },
      { name: "PDF to JSON", href: "/pdf-tools/pdf-to-json", icon: Braces },
      { name: "Images to PDF", href: "/convertpdf", icon: FileText },
    ],
  },
  {
    title: "Developer Tools",
    variant: "list",
    tools: [
      { name: "QR Code Generator", href: "/developer-tools/qr-code-generator", icon: QrCode },
      { name: "JSON Formatter", href: "/developer-tools/json-formatter", icon: Code2 },
      { name: "Base64 Encoder", href: "/developer-tools/base64-encoder", icon: Code2 },
      { name: "Image to Base64", href: "/image-tools/image-to-base64", icon: ImageIcon },
      { name: "Favicon & ICO", href: "/image-tools/favicon-generator", icon: Globe },
    ],
  },
];

export default function BentoToolsGrid() {
  const { t } = useLanguage();

  const groupTitleMap: Record<string, string> = {
    "AI Studio": t("bento.aiStudio", "AI Studio"),
    "Image Tools": t("bento.imageTools", "Image Tools"),
    "PDF Tools": t("bento.pdfTools", "PDF Tools"),
    "Developer Tools": t("bento.devTools", "Developer Tools"),
  };

  const toolNameMap: Record<string, string> = {
    "AI Photo Enhancer": t("tool.aiEnhancer", "AI Photo Enhancer"),
    "Background Remover": t("tool.bgRemover", "Background Remover"),
    "Compress Images": t("tool.compressImages", "Compress Images"),
    "HEIC to JPG": t("tool.heicToJpg", "HEIC to JPG"),
    "HEIC to PNG": t("tool.heicToPng", "HEIC to PNG"),
    "WebP to PNG": t("tool.webpToPng", "WebP to PNG"),
    "WebP to JPG": t("tool.webpToJpg", "WebP to JPG"),
    "Convert to WebP": t("tool.convertWebp", "Convert to WebP"),
    "Convert to PNG": t("tool.convertPng", "Convert to PNG"),
    "Convert to JPG": t("tool.convertJpg", "Convert to JPG"),
    "Crop & Rotate": t("tool.cropRotate", "Crop & Rotate"),
    "Image Resizer": t("tool.imageResizer", "Image Resizer"),
    "SVG to PNG": t("tool.svgToPng", "SVG to PNG"),
    "Image to SVG": t("tool.imageToSvg", "Image to SVG"),
    "Passport Photo": t("tool.passportPhoto", "Passport Photo"),
    "Watermark Image": t("tool.watermarkImage", "Watermark Image"),
    "Blur & Pixelate": t("tool.blurPixelate", "Blur & Pixelate"),
    "Color Picker": t("tool.colorPicker", "Color Picker"),
    "CSS Filter Generator": t("tool.cssFilterGenerator", "CSS Filter Generator"),
    "PDF Editor": t("tool.pdfEditor", "PDF Editor"),
    "Compress PDF": t("tool.compressPdf", "Compress PDF"),
    "Merge PDF": t("tool.mergePdf", "Merge PDF"),
    "Split PDF": t("tool.splitPdf", "Split PDF"),
    "Rotate PDF": t("tool.rotatePdf", "Rotate PDF"),
    "PDF to JPG": t("tool.pdfToJpg", "PDF to JPG"),
    "PDF to PNG": t("tool.pdfToPng", "PDF to PNG"),
    "PDF to JSON": t("tool.pdfToJson", "PDF to JSON"),
    "Images to PDF": t("tool.imagesToPdf", "Images to PDF"),
    "QR Code Generator": t("tool.qrGenerator", "QR Code Generator"),
    "JSON Formatter": t("tool.jsonFormatter", "JSON Formatter"),
    "Base64 Encoder": t("tool.base64Encoder", "Base64 Encoder"),
    "Image to Base64": t("tool.imageToBase64", "Image to Base64"),
    "Favicon & ICO": t("tool.faviconIco", "Favicon & ICO"),
  };

  const toolDescMap: Record<string, string> = {
    "Upscale and enhance your photos": t("tool.aiEnhancerDesc", "Upscale and enhance your photos"),
    "Remove background instantly": t("tool.bgRemoverDesc", "Remove background instantly"),
  };

  const localizedGroups = TOOL_GROUPS.map((group) => ({
    ...group,
    title: groupTitleMap[group.title] ?? group.title,
    tools: group.tools.map((tool) => ({
      ...tool,
      name: toolNameMap[tool.name] ?? tool.name,
      description: tool.description ? (toolDescMap[tool.description] ?? tool.description) : undefined,
    })),
  }));

  return (
    <section className="bento-section-container" aria-label="Explore All SnapImg Tools">
      <div className="bento-section-header">
        <h2 className="bento-section-title">{t("bento.title", "All Tools")}</h2>
        <p className="bento-section-subtitle">
          {t("bento.subtitle", "Fast image, PDF, and developer tools.")}
        </p>
      </div>

      <div className="bento-grid">
        {localizedGroups.map((group) => {
          const isFeatured = group.variant === "featured";

          return (
            <div key={group.title} className="bento-card">
              <div className="bento-card-header">
                <h3 className="bento-card-title">{group.title}</h3>
              </div>

              {isFeatured ? (
                <div className="bento-featured-grid">
                  {group.tools.map((tool, index) => {
                    const ToolIcon = tool.icon;
                    return (
                      <Link
                        key={tool.name}
                        href={tool.href}
                        className={`bento-featured-card${index === 0 ? " bento-featured-card--accent" : ""}`}
                      >
                        <div className="bento-featured-top">
                          <div className="bento-featured-icon-box">
                            <ToolIcon size={19} />
                          </div>
                          <h4 className="bento-featured-title">{tool.name}</h4>
                          {tool.description && (
                            <p className="bento-featured-desc">{tool.description}</p>
                          )}
                        </div>
                        <span className="bento-featured-arrow" aria-hidden="true">
                          <ArrowRight size={15} />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="bento-tools-grid">
                  {group.tools.map((tool) => {
                    const ToolIcon = tool.icon;
                    return (
                      <Link
                        key={tool.name}
                        href={tool.href}
                        className={`bento-tool-item${tool.fullWidth ? " bento-tool-item--full" : ""}`}
                      >
                        <ToolIcon size={16} className="bento-tool-icon" />
                        <span className="bento-tool-name">{tool.name}</span>
                        <ChevronRight size={15} className="bento-item-arrow" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
