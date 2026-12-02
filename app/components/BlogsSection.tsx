"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { ALL_BLOGS, BLOG_CATEGORIES, type BlogCategory } from "@/lib/blogs";

export default function BlogsSection() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<"Featured" | BlogCategory>("Featured");

  const displayedPosts =
    activeCategory === "Featured"
      ? ALL_BLOGS.slice(0, 3)
      : ALL_BLOGS.filter((p) => p.category === activeCategory).slice(0, 3);

  return (
    <section className="section-container" aria-labelledby="home-blogs-heading">
      <div className="blogs-section-header">
        <div>
          <span className="guide-pill-badge">
            <BookOpen size={15} /> {t("blogs.badge", "Engineering & SEO Blog")}
          </span>
          <h2 id="home-blogs-heading" className="blogs-section-title">
            {t("blogs.title", "Latest Guides & Deep Dives")}
          </h2>
        </div>
        <Link href="/blogs" className="hub-card-launch guide-card-cta">
          {t("blogs.viewAll", "View All Blogs")} <ArrowRight size={16} />
        </Link>
      </div>

      <div className="blog-category-pills blog-home-pills" role="tablist" aria-label="Filter home blog posts">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "Featured"}
          onClick={() => setActiveCategory("Featured")}
          className={`blog-cat-pill ${activeCategory === "Featured" ? "active" : ""}`}
        >
          Featured
        </button>
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
            className={`blog-cat-pill ${activeCategory === cat ? "active" : ""}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="how-to-grid">
        {displayedPosts.map((post) => (
          <article key={post.slug} className="guide-article-card">
            <div className="guide-card-top">
              <span className="guide-category-tag">
                {post.category}
              </span>
              <span className="contact-badge">{post.readTime}</span>
            </div>

            <h3 className="guide-card-heading">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h3>

            <p className="guide-card-snippet">{post.excerpt}</p>

            <Link href={`/blog/${post.slug}`} className="hub-card-launch guide-card-cta">
              {t("blogs.readMore", "Read article")} <ArrowRight size={16} />
            </Link>
          </article>
        ))}
      </div>

      <div className="blogs-view-all-row">
        <Link href="/blogs" className="btn-action-primary">
          {t("blogs.viewAllCount", `View All Blogs (${ALL_BLOGS.length})`)} <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
