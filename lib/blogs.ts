import type { BlogCategory, BlogPost } from "./blog-types";
import { AI_IMAGE_BLOGS } from "./blogs-ai-image";
import { PERF_SEO_BLOGS } from "./blogs-perf-seo";
import { PDF_DEV_BLOGS } from "./blogs-pdf-dev";

export type { BlogCategory, BlogPost, BlogSection, BlogFaq } from "./blog-types";

export const ALL_BLOGS: BlogPost[] = [
  ...AI_IMAGE_BLOGS,
  ...PERF_SEO_BLOGS,
  ...PDF_DEV_BLOGS,
];

export const BLOG_CATEGORIES: BlogCategory[] = [
  "AI & Restoration",
  "Image Optimization",
  "Web Performance & SEO",
  "Format Engineering",
  "PDF & Documents",
  "Developer Workflows",
  "Privacy & Security",
];

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return ALL_BLOGS.find((post) => post.slug === slug);
}

export function getRelatedBlogs(currentSlug: string, category: BlogCategory, count = 3): BlogPost[] {
  const sameCategory = ALL_BLOGS.filter(
    (p) => p.slug !== currentSlug && p.category === category
  );
  const others = ALL_BLOGS.filter(
    (p) => p.slug !== currentSlug && p.category !== category
  );
  return [...sameCategory, ...others].slice(0, count);
}

export const BLOGS_HUB_FAQS = [
  {
    q: "Which image format ranks best for Google Core Web Vitals and SEO?",
    a: "WebP and AVIF deliver the fastest Largest Contentful Paint (LCP) for photos and transparent UI graphics because they shrink payloads by 25% to 50% compared to JPEG and PNG without sacrificing clarity. SVG is ideal for logos and icons because vector paths stay razor-sharp at near-zero file size.",
  },
  {
    q: "How much can I compress JPG and PNG images without visible quality loss?",
    a: "Photographs compressed with perceptual lossy tuning at 75% to 85% quality typically drop 50% to 75% in byte size with no noticeable blur. PNG graphics and UI screenshots compressed via smart palette quantization routinely save 60% to 80% while retaining crisp edges.",
  },
  {
    q: "How does AI 4K photo enhancement differ from standard image resizing?",
    a: "Bicubic or bilinear resizing only interpolates neighboring pixels, which blurs details above 150% scale. AI super-resolution reconstructs high-frequency textures—such as hair strands, eye catchlights, fabric weave, and fine typography—while denoising compression artifacts before upscaling.",
  },
  {
    q: "Why does client-side image and PDF processing matter for privacy and security?",
    a: "When compression, format conversion, and PDF editing run inside your browser via WebAssembly and HTML5 Canvas, sensitive invoices, contracts, and personal photos never leave your device. There is zero server upload, zero cloud retention, and zero third-party model training.",
  },
  {
    q: "What image file sizes does Google recommend for fast mobile page speeds?",
    a: "Aim to keep above-the-fold hero images under 120–180 KB in WebP, archive and product card thumbnails under 35–65 KB, and inline SVG brand icons under 10 KB, while always setting explicit width and height attributes to prevent Cumulative Layout Shift (CLS).",
  },
  {
    q: "Are SnapIMG's tutorials, image tools, and PDF editors completely free?",
    a: "Yes. Every engineering guide and browser tool on SnapIMG is free to use with zero account sign-ups, zero watermarks, batch ZIP export support, and unrestricted access across desktop and mobile browsers.",
  },
];
