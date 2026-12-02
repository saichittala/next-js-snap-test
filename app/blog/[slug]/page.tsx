import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles, Tag } from "lucide-react";
import { ALL_BLOGS, getBlogBySlug, getRelatedBlogs } from "@/lib/blogs";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_BLOGS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) {
    return { title: "Article Not Found | SnapIMG" };
  }
  return {
    title: post.seoTitle,
    description: post.seoDescription,
    keywords: post.keywords,
    alternates: {
      canonical: `https://snapimg.site/blog/${post.slug}`,
    },
    openGraph: {
      title: post.seoTitle,
      description: post.seoDescription,
      url: `https://snapimg.site/blog/${post.slug}`,
      siteName: "SnapIMG",
      type: "article",
      publishedTime: post.publishedAt,
      authors: [post.author],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.seoDescription,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) notFound();

  const related = getRelatedBlogs(post.slug, post.category, 3);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://snapimg.site" },
          { "@type": "ListItem", position: 2, name: "Blog", item: "https://snapimg.site/blog" },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: `https://snapimg.site/blog/${post.slug}`,
          },
        ],
      },
      {
        "@type": "Article",
        headline: post.title,
        description: post.seoDescription,
        datePublished: post.publishedAt,
        dateModified: post.publishedAt,
        author: { "@type": "Organization", name: post.author },
        publisher: {
          "@type": "Organization",
          name: "SnapIMG",
          url: "https://snapimg.site",
        },
        mainEntityOfPage: `https://snapimg.site/blog/${post.slug}`,
        keywords: post.keywords.join(", "),
      },
      ...(post.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: post.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <article className="doc-page-container blog-article-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/blog">Blog</Link>
        <span>/</span>
        <span>{post.category}</span>
      </nav>

      <header className="doc-header">
        <div className="blog-meta-row">
          <span className="guide-pill-badge" style={{ marginBottom: 0 }}>
            <Tag size={14} /> {post.category}
          </span>
          <span className="blog-meta-item">
            <Clock size={14} /> {post.readTime}
          </span>
          <span className="blog-meta-item">Updated {post.publishedAt}</span>
        </div>

        <h1 className="blog-article-h1">{post.title}</h1>
        <p className="blog-article-lead">{post.excerpt}</p>
      </header>

      {/* Key Takeaways (Featured Snippet Optimized) */}
      <section className="blog-takeaways-box" aria-label="Key Takeaways">
        <h2 className="blog-takeaways-title">
          <Sparkles size={18} /> Key Takeaways
        </h2>
        <ul className="blog-takeaways-list">
          {post.keyTakeaways.map((item, idx) => (
            <li key={idx}>
              <CheckCircle2 size={16} className="blog-check-icon" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Main Article Sections */}
      <div className="blog-sections-stack">
        {post.sections.map((section, idx) => (
          <section key={idx} className="blog-section-block">
            <h2>{section.heading}</h2>
            {section.body.map((para, pIdx) => (
              <p key={pIdx}>{para}</p>
            ))}
            {section.codeOrSpec && (
              <pre className="blog-spec-code">
                <code>{section.codeOrSpec}</code>
              </pre>
            )}
            {section.callout && <div className="blog-callout">{section.callout}</div>}
          </section>
        ))}
      </div>

      {/* Direct Tool CTA */}
      <section className="blog-tool-cta-card">
        <div>
          <h3>Put This Guide Into Practice Free</h3>
          <p>
            Try SnapIMG&apos;s client-side tool right in your browser—zero sign-up, zero watermarks,
            100% private.
          </p>
        </div>
        <Link href={post.relatedTool.href} className="btn-action-primary">
          {post.relatedTool.label} <ArrowRight size={16} />
        </Link>
      </section>

      {/* FAQ Section */}
      {post.faqs.length > 0 && (
        <section className="blog-faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="blog-faq-list">
            {post.faqs.map((faq, idx) => (
              <div key={idx} className="blog-faq-item">
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Related Articles */}
      <section className="blog-related-section">
        <div className="blog-related-header">
          <h2>Related Engineering Guides</h2>
          <Link href="/blog" className="hub-card-launch guide-card-cta">
            <ArrowLeft size={16} /> All {ALL_BLOGS.length} Articles
          </Link>
        </div>
        <div className="how-to-grid">
          {related.map((item) => (
            <article key={item.slug} className="guide-article-card">
              <div className="guide-category-tag">{item.category}</div>
              <h3 className="guide-card-heading">
                <Link href={`/blog/${item.slug}`}>{item.title}</Link>
              </h3>
              <p className="guide-card-snippet">{item.excerpt}</p>
              <Link href={`/blog/${item.slug}`} className="hub-card-launch guide-card-cta">
                Read Article <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
}
