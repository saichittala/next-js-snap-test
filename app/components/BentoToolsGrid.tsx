import React from "react";
import Link from "next/link";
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
      { name: "JSON Formatter", href: "/developer-tools/json-formatter", icon: Code2 },
      { name: "Base64 Encoder", href: "/developer-tools/base64-encoder", icon: Code2 },
      { name: "Image to Base64", href: "/image-tools/image-to-base64", icon: ImageIcon },
      { name: "Favicon & ICO", href: "/image-tools/favicon-generator", icon: Globe },
    ],
  },
];

export default function BentoToolsGrid() {
  return (
    <section className="bento-section-container" aria-label="Explore All SnapImg Tools">
      <div className="bento-section-header">
        <h2 className="bento-section-title">All Tools</h2>
        <p className="bento-section-subtitle">
          Fast image, PDF, and developer tools.
        </p>
      </div>

      <div className="bento-grid">
        {TOOL_GROUPS.map((group) => {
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
