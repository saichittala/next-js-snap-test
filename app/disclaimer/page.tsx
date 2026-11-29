import type { Metadata } from "next";
import { Badge } from "@/components/arc/badge/badge";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Disclaimer | SnapImg",
  description:
    "Legal disclaimer, service warranties, file verification advisory, and backup recommendations for SnapImg online tools.",
  alternates: {
    canonical: "https://snapimg.site/disclaimer",
  },
  openGraph: {
    title: "Disclaimer | SnapImg",
    description: "Legal disclaimer and service warranties for SnapImg online tools.",
    url: "https://snapimg.site/disclaimer",
    siteName: "SnapIMG",
    type: "website",
  },
};

export default function DisclaimerPage() {
  const currentYear = new Date().getFullYear();

  return (
    <article className="doc-page-container">
      <header className="doc-header">
        <div className="doc-badge-wrap">
          <Badge tone="warning" size="sm" pill icon={<AlertTriangle size={14} />}>
            Legal Notice
          </Badge>
        </div>
        <h1>Website & Service Disclaimer</h1>
        <p className="tool-header-desc">
          Last revised: {currentYear} • Please review the following technical and legal disclaimers regarding use of SnapImg tools.
        </p>
      </header>

      <section className="doc-section">
        <h2>1. Service Provided &quot;As-Is&quot;</h2>
        <p>
          SnapImg provides free online utilities—including image compression, format converters, PDF editing tools, and neural photo processing—on an &quot;as-is&quot; and &quot;as-available&quot; basis. While we employ rigorous engineering to deliver high-quality outputs, SnapImg makes no express or implied warranties, representations, or guarantees regarding uninterrupted operation, error-free execution, or fitness for a particular purpose.
        </p>
      </section>

      <section className="doc-section">
        <h2>2. Data Backup & Original File Retention Advisory</h2>
        <p>
          <strong>Always retain master copies of your original files.</strong> All file transformations, rasterizations, and vector document edits are executed locally inside your web browser. SnapImg does not maintain backup archives, version histories, or cloud copies of your files.
        </p>
        <p>
          In the event of an unexpected browser tab closure, memory exhaustion, operating system restart, or software bug, unexported in-memory sessions cannot be recovered from our servers. You assume sole responsibility for maintaining backups of all critical data.
        </p>
      </section>

      <section className="doc-section">
        <h2>3. Output Verification & Conversion Accuracy</h2>
        <p>
          When converting vector graphics, rasterizing high-density photography, or editing complex typography in PDF contracts, slight differences in local system fonts, color spaces, or rendering engines may occur. Users must inspect and verify the fidelity, text accuracy, layout integrity, and visual quality of converted outputs before submitting documents for formal legal, financial, architectural, or professional publishing purposes.
        </p>
      </section>

      <section className="doc-section">
        <h2>4. Limitation of Liability</h2>
        <p>
          Under no circumstances shall SnapImg, its creators, contributors, or affiliated partners be liable for any direct, indirect, incidental, consequential, special, or exemplary damages—including but not limited to loss of data, lost profits, business interruption, or document formatting discrepancies—arising out of or in connection with the use or inability to use our tools.
        </p>
      </section>

      <section className="doc-section">
        <h2>5. External Links and Third-Party Content</h2>
        <p>
          SnapImg may contain hyperlinks to external documentation, font foundries (such as Google Fonts), or sponsor advertisements. We do not endorse, oversee, or assume responsibility for the content, privacy practices, or accuracy of third-party websites.
        </p>
      </section>

      <section className="doc-section">
        <h2>6. Contact and Inquiries</h2>
        <p>
          If you have questions regarding this disclaimer, please contact us at <a href="mailto:support@snapimg.site" style={{ color: "var(--brand)", textDecoration: "underline" }}>support@snapimg.site</a>.
        </p>
      </section>
    </article>
  );
}
