import type { Metadata } from "next";
import { Badge } from "@/components/arc/badge/badge";

export const metadata: Metadata = {
  title: "Privacy Policy | SnapIMG",
  description: "Privacy policy for SnapIMG online image compression and conversion tools.",
  alternates: {
    canonical: "https://snapimg.site/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  const currentYear = new Date().getFullYear();

  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="success" size="sm" pill dot>
            Zero Server Storage Policy
          </Badge>
        </div>
        <h1>Privacy Policy</h1>
        <p className="tool-header-desc">
          Last revised: {currentYear}
        </p>
      </header>

      <section className="doc-section">
        <h2>1. Client-Side Image Processing & Privacy</h2>
        <p>
          At SnapIMG, your privacy is our foundational principle. All image compression, format conversion, and PDF compilation operations are performed entirely on your device using client-side Web APIs (HTML5 Canvas, Web Workers, and WebAssembly).
        </p>
        <p>
          <strong>Your images and documents are never uploaded to any remote server or third-party cloud.</strong> We do not inspect, collect, store, train AI models on, or share your files. Once you close your browser tab, all temporary data in memory is discarded immediately.
        </p>
      </section>

      <section className="doc-section">
        <h2>2. Telemetry and Information We Collect</h2>
        <p>
          Because file processing is executed entirely in your local browser sandbox, SnapIMG does not require user registration, login credentials, or personal identity details to access our tools.
        </p>
        <p>
          We may use industry-standard web analytics and trusted third-party advertising partners (such as Google AdSense) that collect anonymous, aggregate telemetry (such as browser type, device resolution, and approximate country) to monitor service health and sustain free operations.
        </p>
      </section>

      <section className="doc-section">
        <h2>3. Cookies and Advertising Partners</h2>
        <p>
          Third-party vendors, including Google, use cookies to serve ads based on prior visits to this or other websites. Google&apos;s use of advertising cookies enables it and its partners to serve relevant advertisements to users based on browsing activity.
        </p>
        <p>
          Users may opt out of personalized advertising at any time by visiting Google Ads Settings or through browser privacy controls.
        </p>
      </section>

      <section className="doc-section">
        <h2>4. Policy Updates</h2>
        <p>
          We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated revision date.
        </p>
      </section>

      <section className="doc-section">
        <h2>5. Contact Us</h2>
        <p>
          If you have questions or inquiries regarding our privacy standards, please contact us at support@snapimg.site.
        </p>
      </section>
    </article>
  );
}
