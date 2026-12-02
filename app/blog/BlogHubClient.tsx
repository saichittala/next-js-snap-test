"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { ALL_BLOGS, BLOG_CATEGORIES, type BlogCategory } from "@/lib/blogs";

export default function BlogHubClient() {
  const [selectedCategory, setSelectedCategory] = useState<"All" | BlogCategory>("All");
  const [query, setQuery] = useState("");

  const filteredBlogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_BLOGS.filter((post) => {
      const matchesCat = selectedCategory === "All" || post.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, query]);

  return (
    <div>
      {/* Search + Category Filter Bar */}
      <div className="blog-filter-bar">
        <div className="blog-search-wrap">
          <Search size={16} className="blog-search-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${ALL_BLOGS.length} engineering & SEO guides...`}
            aria-label="Search blog articles"
            className="blog-search-input"
          />
        </div>

        <div className="blog-category-pills" role="tablist" aria-label="Blog categories">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "All"}
            onClick={() => setSelectedCategory("All")}
            className={`blog-cat-pill ${selectedCategory === "All" ? "active" : ""}`}
          >
            All ({ALL_BLOGS.length})
          </button>
          {BLOG_CATEGORIES.map((cat) => {
            const count = ALL_BLOGS.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`blog-cat-pill ${selectedCategory === cat ? "active" : ""}`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredBlogs.length === 0 ? (
        <div className="blog-empty-state">
          <BookOpen size={28} />
          <p>No articles matched &ldquo;{query}&rdquo;. Try another keyword or clear filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All");
            }}
            className="btn-action-secondary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-hub-cards">
          {filteredBlogs.map((post) => (
            <article key={post.slug} className="guide-article-card">
              <div className="guide-card-top">
                <span className="guide-category-tag" style={{ marginBottom: 0 }}>
                  {post.category}
                </span>
                <span className="contact-badge">{post.readTime}</span>
              </div>

              <h2 className="guide-card-heading">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>

              <p className="guide-card-snippet">{post.excerpt}</p>

              <Link href={`/blog/${post.slug}`} className="hub-card-launch guide-card-cta">
                Read Article <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
