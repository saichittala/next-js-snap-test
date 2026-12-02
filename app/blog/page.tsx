import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { ALL_BLOGS } from "@/lib/blogs";
import BlogHubClient from "./BlogHubClient";

export const metadata: Metadata = {
  title: "SnapIMG Blog — 52+ Image, AI, PDF & Core Web Vitals Engineering Guides",
  description:
    "Explore 52+ in-depth guides on AI 4K photo enhancement, image compression, WebP/AVIF formats, Core Web Vitals LCP/CLS SEO, zero-knowledge PDF workflows, and developer utilities.",
  alternates: {
    canonical: "https://snapimg.site/blog",
  },
  openGraph: {
    title: "SnapIMG Engineering & SEO Blog — 52+ Guides",
    description:
      "Authoritative playbooks on image optimization, AI restoration, PDF privacy, and web performance.",
    url: "https://snapimg.site/blog",
    siteName: "SnapIMG",
    type: "website",
  },
};

const blogSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "SnapIMG Engineering & SEO Blog",
  url: "https://snapimg.site/blog",
  description:
    "Technical articles on image compression, format engineering, AI photo restoration, PDF privacy, and Core Web Vitals SEO.",
  blogPost: ALL_BLOGS.map((post) => ({
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription,
    url: `https://snapimg.site/blog/${post.slug}`,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: post.author },
  })),
};

export default function BlogPage() {
  return (
    <article className="hub-page-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />

      <header className="doc-header centered">
        <div className="doc-badge-wrap">
          <span className="guide-pill-badge">
            <BookOpen size={16} /> {ALL_BLOGS.length} Engineering &amp; SEO Guides
          </span>
        </div>
        <h1>SnapIMG Technical Blog</h1>
        <p className="tool-header-desc centered">
          World-class playbooks on AI 4K restoration, WebP/AVIF format engineering, Core Web Vitals
          SEO, zero-knowledge PDF workflows, and client-side privacy.
        </p>
      </header>

      <BlogHubClient />
    </article>
  );
}
