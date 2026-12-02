import Link from "next/link";
import { BookOpen } from "lucide-react";
import { ALL_BLOGS, BLOGS_HUB_FAQS } from "@/lib/blogs";
import BlogHubClient from "@/app/blog/BlogHubClient";
import BlogsSeoContent from "./BlogsSeoContent";

const blogsHubSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://snapimg.site" },
        { "@type": "ListItem", position: 2, name: "Blogs", item: "https://snapimg.site/blogs" },
      ],
    },
    {
      "@type": "CollectionPage",
      name: "SnapIMG Engineering, Image Optimization & SEO Blog",
      url: "https://snapimg.site/blogs",
      description:
        "Complete collection of 52+ technical articles on AI 4K photo enhancement, lossless image compression, WebP/AVIF formats, Core Web Vitals SEO, zero-knowledge PDF editing, and web developer tools.",
    },
    {
      "@type": "Blog",
      name: "SnapIMG Engineering & SEO Blog",
      url: "https://snapimg.site/blogs",
      description:
        "Authoritative guides on image compression, format engineering, AI photo restoration, PDF privacy, and Core Web Vitals SEO.",
      blogPost: ALL_BLOGS.map((post) => ({
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seoDescription,
        url: `https://snapimg.site/blog/${post.slug}`,
        datePublished: post.publishedAt,
        author: { "@type": "Organization", name: post.author },
      })),
    },
    {
      "@type": "FAQPage",
      mainEntity: BLOGS_HUB_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    },
  ],
};

export default function BlogsHubPageContent() {
  return (
    <article className="hub-page-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogsHubSchema) }}
      />

      <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>All Blogs</span>
      </nav>

      <header className="doc-header centered">
        <div className="doc-badge-wrap">
          <span className="guide-pill-badge">
            <BookOpen size={16} /> {ALL_BLOGS.length} Engineering &amp; SEO Guides
          </span>
        </div>
        <h1>SnapIMG Technical Blog &amp; Optimization Guides</h1>
        <p className="tool-header-desc centered">
          Explore all {ALL_BLOGS.length} playbooks on AI 4K restoration, WebP/AVIF format engineering, Core Web Vitals LCP/CLS SEO, zero-knowledge PDF workflows, and client-side privacy.
        </p>
      </header>

      <BlogHubClient />

      <BlogsSeoContent />
    </article>
  );
}
