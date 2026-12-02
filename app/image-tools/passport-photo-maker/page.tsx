import type { Metadata } from "next";
import PassportPhotoClient from "./PassportPhotoClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Passport Photo Maker Online — 2×2, 35×45mm & 4×6 Print Sheet | SnapImg",
  description:
    "Create official-size passport and visa photos online for free. Supports US 2×2 inch, UK/EU/India 35×45mm, Canada 50×70mm, and printable 4×6 inch 6-photo sheets locally.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/passport-photo-maker",
  },
  keywords: [
    "passport photo maker",
    "passport size photo online",
    "2x2 photo maker",
    "35x45mm photo converter",
    "visa photo maker free",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Passport Photo Maker",
  operatingSystem: "All",
  applicationCategory: "MultimediaApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free in-browser 300 DPI passport photo maker with printable 4x6 sheet export.",
};

export default function PassportPhotoPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Online Passport Photo Maker</h1>
        <p className="tool-hero-desc">
          Crop and size your portrait to official 300 DPI passport and visa dimensions (US 2×2&quot;, UK/EU/India 35×45mm, Canada) and export a single photo or 4×6&quot; print sheet.
        </p>
      </div>

      <PassportPhotoClient />

      <ToolSeoContent
        toolName="Passport Photo Maker"
        category="Image Tools"
        description="Privacy-first 300 DPI passport and ID photo formatter with biometric face alignment guides and 4x6 printable sheet generation."
        inputFormats={["JPG", "PNG", "WebP"]}
        outputFormats={["JPG (300 DPI Single)", "JPG (4×6 Print Sheet)"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          { step: "Step 1", instruction: "Upload a front-facing portrait photo with even lighting." },
          { step: "Step 2", instruction: "Select your country preset and use zoom/position sliders to align your head inside the guide." },
          { step: "Step 3", instruction: "Download a single digital passport photo or a 6-photo 4×6\" sheet ready for printing." },
        ]}
        features={[
          { title: "Official Country Presets", description: "US 2×2 in, UK/EU/India/Schengen 35×45mm, Canada 50×70mm, and more." },
          { title: "4×6 Printable Sheet", description: "Generates a 300 DPI 6-photo sheet for inexpensive photo lab printing." },
          { title: "Zero Server Uploads", description: "Your ID and passport photos remain 100% private on your device." },
        ]}
        useCases={[
          { title: "Passport & Visa Applications", description: "Format compliant digital photos for online government portals." },
          { title: "ID Cards & Badges", description: "Create uniform portrait headshots for work or school IDs." },
        ]}
        relatedTools={[
          { name: "Background Remover", href: "/removebg", description: "Remove busy backgrounds before setting a white fill." },
          { name: "Image Cropper", href: "/image-tools/image-cropper", description: "Crop and rotate photos with aspect ratio presets." },
        ]}
        faqItems={[
          {
            q: "Are my ID and passport photos uploaded anywhere?",
            a: "Never. All cropping, scaling, and sheet layout happens 100% locally in your browser.",
          },
          {
            q: "Can I remove the background before making a passport photo?",
            a: "Yes! You can run your portrait through our AI Background Remover first, then open it here with a white background fill.",
          },
        ]}
      />
    </div>
  );
}
