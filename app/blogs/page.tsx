import type { Metadata } from "next";
import BlogsHubPageContent from "@/app/components/BlogsHubPageContent";

export const metadata: Metadata = {
  title: "All Blogs — 52+ Image Optimization, AI 4K, PDF & Core Web Vitals Guides | SnapIMG",
  description:
    "Browse all 52+ SnapIMG engineering guides: AI 4K upscaling, background removal, lossy vs lossless image compression, WebP vs AVIF vs JPG/PNG, Core Web Vitals LCP/CLS SEO, and client-side PDF workflows.",
  keywords: [
    "image optimization blog",
    "core web vitals image seo",
    "compress images without losing quality",
    "webp vs avif vs png vs jpg",
    "ai 4k photo upscaler guide",
    "ai background removal matting",
    "client side pdf editor privacy",
    "svg vectorization benchmarks",
    "snapimg blog",
  ],
  alternates: {
    canonical: "https://snapimg.site/blogs",
  },
  openGraph: {
    title: "All Blogs — 52+ Image Optimization, AI & Core Web Vitals Guides | SnapIMG",
    description:
      "Authoritative playbooks on image compression, format engineering, AI restoration, PDF privacy, and Google Core Web Vitals SEO.",
    url: "https://snapimg.site/blogs",
    siteName: "SnapIMG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SnapIMG Engineering & SEO Blog — All 52+ Guides",
    description:
      "Master image compression, WebP/AVIF formats, Core Web Vitals LCP/CLS SEO, AI photo enhancement, and private PDF workflows.",
  },
};

export default function BlogsPage() {
  return <BlogsHubPageContent />;
}
