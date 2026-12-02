export type BlogCategory =
  | "AI & Restoration"
  | "Image Optimization"
  | "Web Performance & SEO"
  | "Format Engineering"
  | "PDF & Documents"
  | "Developer Workflows"
  | "Privacy & Security";

export interface BlogSection {
  heading: string;
  body: string[];
  callout?: string;
  codeOrSpec?: string;
}

export interface BlogFaq {
  q: string;
  a: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  category: BlogCategory;
  readTime: string;
  publishedAt: string;
  author: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: BlogSection[];
  faqs: BlogFaq[];
  relatedTool: {
    label: string;
    href: string;
  };
}
