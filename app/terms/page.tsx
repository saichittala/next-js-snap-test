import type { Metadata } from "next";
import { Badge } from "@/components/arc/badge/badge";

export const metadata: Metadata = {
  title: "Terms of Use | SnapIMG",
  description: "Terms and conditions of using SnapIMG online tools.",
  alternates: {
    canonical: "https://snapimg.site/terms",
  },
};

export default function TermsPage() {
  const currentYear = new Date().getFullYear();

  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="neutral" size="sm" pill>
            Terms of Service
          </Badge>
        </div>
        <h1>Terms of Use</h1>
        <p className="tool-header-desc">
          Last revised: {currentYear}
        </p>
      </header>

      <section className="doc-section">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing and utilizing SnapIMG (&quot;the Service&quot;), you agree to comply with and be bound by these Terms of Use and all applicable laws and regulations. If you do not agree with any of these terms, you should discontinue use of the site.
        </p>
      </section>

      <section className="doc-section">
        <h2>2. Permitted Use & License</h2>
        <p>
          SnapIMG grants you a personal, non-exclusive, non-transferable, revocable license to use our web-based image compression and conversion tools for personal or commercial purposes.
        </p>
        <p>
          You agree not to exploit the Service for unlawful purposes, reverse-engineer proprietary algorithms, or introduce malicious payloads into the software.
        </p>
      </section>

      <section className="doc-section">
        <h2>3. Disclaimer of Warranties</h2>
        <p>
          The materials and tools on SnapIMG are provided on an &quot;as is&quot; and &quot;as available&quot; basis without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, or non-infringement.
        </p>
      </section>

      <section className="doc-section">
        <h2>4. Limitation of Liability</h2>
        <p>
          Under no circumstances shall SnapIMG or its operators be liable for any indirect, incidental, or consequential damages resulting from the use or inability to use the tools provided on this website.
        </p>
      </section>

      <section className="doc-section">
        <h2>5. Amendments to Terms</h2>
        <p>
          SnapIMG reserves the right to modify these Terms of Use at any time. Continued use of the website following any revisions signifies your acceptance of the revised terms.
        </p>
      </section>
    </article>
  );
}
