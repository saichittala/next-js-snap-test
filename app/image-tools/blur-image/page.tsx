import type { Metadata } from "next";
import BlurImageClient from "./BlurImageClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Blur & Pixelate Image Online Free — Hide Faces & Sensitive Info | SnapImg",
  description:
    "Blur or pixelate parts of an image online for free. Paint over faces, license plates, or private text, or blur the entire photo 100% locally in your browser.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/blur-image",
  },
  keywords: [
    "blur image online",
    "pixelate image",
    "blur face in photo",
    "censor image online",
    "hide text in screenshot",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Blur & Pixelate Image",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free in-browser image blur and mosaic pixelation tool for privacy redaction.",
};

export default function BlurImagePage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Blur &amp; Pixelate Image Online</h1>
        <p className="tool-hero-desc">
          Redact faces, license plates, emails, or sensitive details with a mosaic pixelate or Gaussian blur brush—100% private in your browser with zero uploads.
        </p>
      </div>

      <BlurImageClient />

      <ToolSeoContent
        toolName="Blur & Pixelate Image"
        category="Image Tools"
        description="Interactive browser-based image redaction tool offering mosaic pixelation, selective blur brush, and full-image Gaussian blur."
        inputFormats={["JPG", "PNG", "WebP", "GIF"]}
        outputFormats={["PNG", "JPG", "WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          { step: "Step 1", instruction: "Drop your screenshot or photo into the workspace." },
          { step: "Step 2", instruction: "Select Pixelate Brush, Blur Brush, or Full Blur and paint over sensitive areas." },
          { step: "Step 3", instruction: "Download your redacted image in PNG, JPG, or WebP format." },
        ]}
        features={[
          { title: "Mosaic Pixelate & Blur Brush", description: "Paint directly over faces, license plates, or private text." },
          { title: "Full-Image Blur", description: "Create soft background blurs with adjustable radius." },
          { title: "Irreversible Redaction", description: "Flattened pixel export ensures redacted data cannot be recovered." },
        ]}
        useCases={[
          { title: "Screenshot Redaction", description: "Hide API keys, emails, and personal info before sharing bug reports." },
          { title: "Face & Plate Privacy", description: "Anonymize bystanders and license plates in public photos." },
        ]}
        relatedTools={[
          { name: "Watermark Image", href: "/image-tools/watermark-image", description: "Add copyright text or logo watermarks." },
          { name: "Compress Images", href: "/compressimages", description: "Optimize redacted screenshots for fast upload." },
        ]}
        faqItems={[
          {
            q: "Is pixelation or blur permanent in the exported image?",
            a: "Yes. The exported PNG/JPG/WebP flattens the canvas pixels so the redacted area cannot be unblurred.",
          },
          {
            q: "Does my sensitive screenshot ever leave my computer?",
            a: "No. Everything runs locally on HTML5 Canvas inside your browser.",
          },
        ]}
      />
    </div>
  );
}
