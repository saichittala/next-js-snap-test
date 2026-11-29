import type { Metadata } from "next";
import { Badge } from "@/components/arc/badge/badge";
import { Cookie } from "lucide-react";

export const metadata: Metadata = {
  title: "Cookie Policy | SnapImg",
  description:
    "Information on how SnapImg uses cookies, local storage, analytics, and advertising technologies, along with user opt-out controls.",
  alternates: {
    canonical: "https://snapimg.site/cookie-policy",
  },
  openGraph: {
    title: "Cookie Policy | SnapImg",
    description: "Learn about how SnapImg uses cookies and local storage.",
    url: "https://snapimg.site/cookie-policy",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function CookiePolicyPage() {
  const currentYear = new Date().getFullYear();

  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="neutral" size="sm" pill icon={<Cookie size={14} />}>
            Transparency & Consent
          </Badge>
        </div>
        <h1>Cookie & Local Storage Policy</h1>
        <p className="tool-header-desc">
          Last updated: {currentYear} • Clear, transparent disclosures regarding how cookies and storage technologies are used on SnapImg.
        </p>
      </header>

      <section className="doc-section">
        <h2>1. What Are Cookies and Local Storage?</h2>
        <p>
          Cookies are small text files placed on your device by websites that you visit. Local Storage and Session Storage are modern HTML5 web browser storage mechanisms that allow websites to store data directly within your browser session without transmitting that data in HTTP request headers.
        </p>
      </section>

      <section className="doc-section">
        <h2>2. How SnapImg Uses Storage Technologies</h2>
        <p>
          SnapImg uses storage strictly for functional application performance, security telemetry, and sustaining our free online service:
        </p>
        <ul style={{ paddingLeft: 20, lineHeight: 1.7, color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          <li>
            <strong>Essential Session Storage:</strong> We use temporary in-memory session keys (such as remembering your active tool tab or local AI engine port) to provide a fluid user interface. No personal identifiers or document files are stored in cookies.
          </li>
          <li>
            <strong>Anonymous Performance Telemetry:</strong> We may use aggregate, non-personally identifiable analytics to track site speed, server uptime, error rates, and Core Web Vitals across different browser engines.
          </li>
          <li>
            <strong>Advertising & Measurement Partners:</strong> Third-party advertising partners, including Google AdSense and Google Ads, may place cookies to serve relevant advertisements, measure ad clicks, and prevent fraudulent bot traffic.
          </li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>3. Third-Party Advertising Cookies (Google Ads & Partners)</h2>
        <p>
          Third-party vendors, including Google, use cookies to serve ads based on prior visits to this website or other sites across the internet. Google&apos;s advertising cookies enable it and its network partners to show ads based on your visit to SnapImg and other sites on the web.
        </p>
        <p>
          Users may opt out of personalized advertising by visiting:
        </p>
        <p>
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--brand)", textDecoration: "underline", fontWeight: 600 }}
          >
            Google Ads Settings (https://www.google.com/settings/ads) →
          </a>
        </p>
        <p>
          Alternatively, you can opt out of third-party vendor use of cookies for personalized advertising by visiting the Network Advertising Initiative opt-out page at <a href="https://www.networkadvertising.org/choices/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--brand)", textDecoration: "underline" }}>www.networkadvertising.org/choices/</a>.
        </p>
      </section>

      <section className="doc-section">
        <h2>4. How to Manage and Disable Cookies in Your Browser</h2>
        <p>
          Most modern web browsers allow you to manage your cookie preferences through their settings menu. You can configure your browser to block third-party cookies, clear cookies upon browser exit, or refuse all cookies. Note that disabling cookies will not affect your ability to use SnapImg&apos;s client-side image compression or PDF editor.
        </p>
      </section>

      <section className="doc-section">
        <h2>5. Inquiries & Updates</h2>
        <p>
          We periodically review this policy to reflect regulatory changes and technical enhancements. For questions regarding our cookie practices, email <a href="mailto:privacy@snapimg.site" style={{ color: "var(--brand)", textDecoration: "underline" }}>privacy@snapimg.site</a>.
        </p>
      </section>
    </article>
  );
}
