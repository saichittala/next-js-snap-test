import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Eraser,
  Zap,
  Image as ImageIcon,
  Camera,
  Crop,
  Layers,
  FileEdit,
  Scissors,
  FileText,
  Code2,
  ArrowRight,
} from "lucide-react";

interface ToolItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

interface ToolGroup {
  title: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  tools: ToolItem[];
}

const TOOL_GROUPS: ToolGroup[] = [
  {
    title: "AI Studio",
    href: "/enhance",
    icon: Sparkles,
    tools: [
      { name: "AI Photo Enhancer", href: "/enhance", icon: Sparkles },
      { name: "Background Remover", href: "/removebg", icon: Eraser },
    ],
  },
  {
    title: "Image Tools",
    href: "/image-tools",
    icon: Zap,
    tools: [
      { name: "Compress Images", href: "/compressimages", icon: Zap },
      { name: "Convert to WebP", href: "/convertwebp", icon: Zap },
      { name: "Convert to PNG", href: "/convertpng", icon: ImageIcon },
      { name: "Convert to JPG", href: "/convertjpg", icon: Camera },
      { name: "Image Resizer", href: "/image-tools/image-resizer", icon: Crop },
      { name: "SVG to PNG", href: "/image-tools/svg-to-png", icon: Sparkles },
      { name: "Image to SVG", href: "/image-tools/image-to-svg", icon: Sparkles },
    ],
  },
  {
    title: "PDF Tools",
    href: "/pdf-tools",
    icon: FileText,
    tools: [
      { name: "PDF Editor", href: "/pdf-editor", icon: FileEdit },
      { name: "Merge PDF", href: "/pdf-tools/merge-pdf", icon: Layers },
      { name: "Split PDF", href: "/pdf-tools/split-pdf", icon: Scissors },
      { name: "PDF to JPG", href: "/pdf-tools/pdf-to-jpg", icon: Camera },
      { name: "Images to PDF", href: "/convertpdf", icon: FileText },
    ],
  },
  {
    title: "Developer Tools",
    href: "/developer-tools",
    icon: Code2,
    tools: [
      { name: "JSON Formatter", href: "/developer-tools/json-formatter", icon: Code2 },
      { name: "Base64 Encoder", href: "/developer-tools/base64-encoder", icon: Code2 },
      { name: "Image to Base64", href: "/image-tools/image-to-base64", icon: ImageIcon },
    ],
  },
];

export default function BentoToolsGrid() {
  return (
    <section className="bento-section-container" aria-label="Explore All SnapImg Tools">
      <div className="bento-section-header">
        <h2 className="bento-section-title">All Tools</h2>
        <p className="bento-section-subtitle">
          Client-side in-browser utilities. 100% private, zero uploads.
        </p>
      </div>

      <div className="bento-grid">
        {TOOL_GROUPS.map((group) => {
          const GroupIcon = group.icon;
          return (
            <div key={group.title} className="bento-card">
              <div className="bento-card-header">
                <div className="bento-card-title-group">
                  <div className="bento-header-icon-box">
                    <GroupIcon size={17} />
                  </div>
                  <h3 className="bento-card-title">{group.title}</h3>
                </div>
                <Link href={group.href} className="bento-view-all-link">
                  View all <ArrowRight size={13} />
                </Link>
              </div>

              <div className="bento-tools-grid">
                {group.tools.map((tool) => {
                  const ToolIcon = tool.icon;
                  return (
                    <Link key={tool.name} href={tool.href} className="bento-tool-item">
                      <ToolIcon size={15} className="bento-tool-icon" />
                      <span className="bento-tool-name">{tool.name}</span>
                      <ArrowRight size={13} className="bento-item-arrow" />
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
