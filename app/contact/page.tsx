import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/arc/badge/badge";
import { Mail, ShieldCheck, Clock, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us & Support | SnapImg",
  description:
    "Get in touch with the SnapImg team for technical support, feature requests, bug reports, and data privacy inquiries. We reply within 24 hours.",
  alternates: {
    canonical: "https://snapimg.site/contact",
  },
  openGraph: {
    title: "Contact Us & Support | SnapImg",
    description: "Get in touch with the SnapImg team for technical support, feature requests, bug reports, and data privacy inquiries.",
    url: "https://snapimg.site/contact",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="info" size="sm" pill icon={<Mail size={14} />}>
            Help & Communication
          </Badge>
        </div>
        <h1>Contact Us & Technical Support</h1>
        <p className="tool-header-desc">
          Have a question, encountered an unexpected bug, or want to suggest a new tool feature? We are here to help.
        </p>
      </header>

      <div className="grid-2-col">
        <div className="contact-card">
          <div className="contact-icon-title">
            <Mail size={22} />
            <h3>Direct Email Support</h3>
          </div>
          <p className="contact-desc">
            For general inquiries, partnership opportunities, and technical questions:
          </p>
          <a href="mailto:support@snapimg.site" className="text-link">
            support@snapimg.site
          </a>
          <div className="contact-badge">
            <Clock size={14} /> Typical response time: Under 24 business hours
          </div>
        </div>

        <div className="contact-card">
          <div className="contact-icon-title">
            <ShieldCheck size={22} />
            <h3>Data & Privacy Inquiries</h3>
          </div>
          <p className="contact-desc">
            Inquiries regarding our zero-server data handling, privacy compliance, or regulatory questions:
          </p>
          <a href="mailto:privacy@snapimg.site" className="text-link">
            privacy@snapimg.site
          </a>
          <div className="contact-badge">
            <CheckCircle2 size={14} color="var(--success)" /> No file records stored on servers
          </div>
        </div>
      </div>

      <section className="doc-section">
        <h2>Before You Reach Out</h2>
        <p>
          To help us resolve your technical questions as quickly as possible, please consider the following:
        </p>
        <ul className="doc-bullet-list">
          <li>
            <strong>Check our Knowledge Base:</strong> Answers to common questions regarding browser compatibility, memory limits, and conversion speeds are detailed in our <Link href="/faq" className="text-link">Frequently Asked Questions</Link>.
          </li>
          <li>
            <strong>Reporting a Conversion or Rendering Bug:</strong> When reporting an issue, please mention your browser name and version (e.g. Chrome 122 on macOS, Safari on iOS 17) and the file format (e.g. 24MB PNG with alpha channel).
          </li>
          <li>
            <strong>Please Do Not Attach Sensitive Documents:</strong> SnapImg tools process files 100% inside your browser. Because email transmits files over public networks, please never email unencrypted confidential documents or personally identifiable records.
          </li>
        </ul>
      </section>

      <section className="doc-section">
        <h2>Frequently Addressed Support Topics</h2>
        <div className="flex-col-gap-md">
          <div className="faq-card-item">
            <h4>
              Why did an image conversion or PDF edit fail?
            </h4>
            <p>
              Because operations execute on your device, very large images (&gt; 50MB) or corrupted PDF streams can occasionally exceed mobile browser memory limits. Closing background tabs or trying in a desktop browser resolves 99% of memory spikes.
            </p>
          </div>

          <div className="faq-card-item">
            <h4>
              Is SnapImg free to use for commercial projects?
            </h4>
            <p>
              Yes. All output files generated with SnapImg are free for personal and commercial usage without royalty claims or licensing fees. Review our <Link href="/terms" className="text-link">Terms of Service</Link> for details.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
