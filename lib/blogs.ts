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
