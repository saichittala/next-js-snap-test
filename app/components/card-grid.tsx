"use client";

import React from "react";
import Link from "next/link";
import {
  Camera,
  Image as ImageIcon,
  Zap,
  FileArchive,
  FileText,
  Eraser,
  Sparkles,
} from "lucide-react";

interface ToolOption {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
  link: string;
  badge?: {
    text: string;
    tone?: "neutral" | "success" | "info" | "warning";
  };
}

const options: ToolOption[] = [
  {
    title: "AI Photo Enhancer",
    description: "Restore faces, preserve natural skin texture, and upscale photos up to 4K.",
    icon: Sparkles,
    link: "/enhance",
    badge: { text: "Remini Grade", tone: "info" },
  },
  {
    title: "Remove Background",
    description: "AI-powered background removal with hair-level precision using BiRefNet.",
    icon: Eraser,
    link: "/removebg",
    badge: { text: "BiRefNet AI", tone: "success" },
  },
  {
    title: "Compress Images",
    description: "Reduce file sizes up to 80% with lossy or lossless compression.",
    icon: FileArchive,
    link: "/compressimages",
    badge: { text: "Popular", tone: "info" },
  },
  {
    title: "Convert to PNG",
    description: "Convert JPG, WebP, and GIFs to lossless full-color PNG images.",
    icon: ImageIcon,
    link: "/convertpng",
    badge: { text: "Lossless", tone: "success" },
  },
  {
    title: "Convert to JPG",
    description: "Convert PNG, WebP, SVG, and GIFs to clean, high-quality JPGs.",
    icon: Camera,
    link: "/convertjpg",
    badge: { text: "Fast", tone: "info" },
  },
  {
    title: "Convert to WebP",
    description: "Convert images to modern WebP format for superior web compression.",
    icon: Zap,
    link: "/convertwebp",
    badge: { text: "Modern", tone: "neutral" },
  },
  {
    title: "Img to PDF",
    description: "Combine multiple images into a single A4 PDF or generate separate files.",
    icon: FileText,
    link: "/convertpdf",
    badge: { text: "Multi-page", tone: "neutral" },
  },
];

export default function OptionsGrid() {
  return (
    <div className="options-grid" role="list">
      {options.map((option) => {
        const IconComponent = option.icon;
        return (
          <div key={option.title} role="listitem">
            <Link href={option.link} className="option-link">
              <div className="option-card">
                <div className="option-card-header">
                  <div className="option-icon-wrap">
                    <IconComponent size={24} strokeWidth={2} className="tool-icon-svg" />
                  </div>
                </div>
                <h2>{option.title}</h2>
                <p>{option.description}</p>
              </div>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
