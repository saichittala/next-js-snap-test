import type { Metadata } from "next";
import BlogsHubPageContent from "@/app/components/BlogsHubPageContent";

export const metadata: Metadata = {
  title: "SnapIMG Blog — 52+ Image, AI, PDF & Core Web Vitals Engineering Guides",
  description:
    "Explore 52+ in-depth guides on AI 4K photo enhancement, image compression, WebP/AVIF formats, Core Web Vitals LCP/CLS SEO, zero-knowledge PDF workflows, and developer utilities.",
  alternates: {
    canonical: "https://snapimg.site/blogs",
  },
  openGraph: {
    title: "SnapIMG Engineering & SEO Blog — 52+ Guides",
    description:
      "Authoritative playbooks on image optimization, AI restoration, PDF privacy, and web performance.",
    url: "https://snapimg.site/blogs",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function BlogPage() {
  return <BlogsHubPageContent />;
}
