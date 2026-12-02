import type { Metadata } from "next";
import CssFilterGeneratorClient from "./CssFilterGeneratorClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free CSS Filter Generator — Live Image Filter & Tailwind Code | SnapImg",
  description:
    "Interactive CSS filter generator with live preview, presets, and instant CSS & Tailwind code export. Adjust brightness, contrast, saturate, blur, hue-rotate, sepia, grayscale, and drop-shadow, or download filtered PNG/JPG/WebP images locally.",
  alternates: {
    canonical: "https://snapimg.site/image-tools/css-filter-generator",
  },
  keywords: [
    "css filter generator",
    "hex to css filter",
    "css color filter generator",
    "css image filter generator",
    "filter css online",
    "recolor svg with css filter",
    "tailwind filter generator",
    "brightness contrast css generator",
    "blur hue-rotate css",
    "online image filter tool",
  ],
  openGraph: {
    title: "Free CSS Filter Generator — Live Image Filter & Tailwind Code | SnapImg",
    description:
      "Tweak all 10 CSS filter functions with instant presets, split before/after comparison, copy-ready CSS/Tailwind snippets, and local image export.",
    url: "https://snapimg.site/image-tools/css-filter-generator",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg CSS Filter Generator",
  operatingSystem: "All",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free in-browser CSS filter generator with live preview, curated presets, CSS/Tailwind snippet export, and full-resolution filtered image download.",
};

const FAQ_ITEMS = [
  {
    q: "Which CSS filter functions are supported by this generator?",
    a: "The generator supports all 10 standard W3C CSS filter functions: brightness(), contrast(), saturate(), grayscale(), sepia(), hue-rotate(), invert(), blur(), opacity(), and drop-shadow().",
  },
  {
    q: "Can I preview filters on my own photo and download the edited image?",
    a: "Yes. You can test filters immediately on the built-in sample scene or upload any PNG, JPG, WebP, GIF, or SVG image. When you are happy with the look, export the filtered result directly as a PNG, JPG, or WebP file—100% locally in your browser.",
  },
  {
    q: "Why does the generated CSS omit filters that are still at their default values?",
    a: "By default, SnapImg outputs the shortest production-ready CSS rule by omitting neutral values such as brightness(100%) or blur(0px). If you want the full explicit declaration for CSS transitions or keyframe animations, check 'Include default filter values' below the code box.",
  },
  {
    q: "Can I copy Tailwind CSS classes instead of vanilla CSS?",
    a: "Yes. Switch the code toggle above the output snippet from 'CSS Rule' or 'Property' to 'Tailwind' to get ready-to-paste Tailwind arbitrary filter utilities.",
  },
  {
    q: "How does the HEX Color to CSS Filter converter work?",
    a: "Switch to 'HEX Color to CSS Filter' at the top of the workspace, enter or pick any #RRGGBB hex code, and SnapImg computes the exact invert(), sepia(), saturate(), hue-rotate(), brightness(), and contrast() chain that recolors a pure black (#000000) SVG, icon, or PNG to your target color with a live loss score.",
  },
  {
    q: "Are my uploaded images sent to a server?",
    a: "No. All canvas rendering, before/after comparison, and image exports execute strictly inside your browser with zero uploads or tracking.",
  },
];

export default function CssFilterGeneratorPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free CSS Filter Generator</h1>
        <p className="tool-hero-desc">
          Tune all 10 CSS image filters visually or convert any HEX color code into a CSS filter chain to recolor black SVGs and icons. Copy CSS or Tailwind code and download filtered images locally.
        </p>
      </div>

      <CssFilterGeneratorClient />

      <ToolSeoContent
        toolName="CSS Filter Generator"
        category="Image Tools"
        description="Visual CSS filter playground and code generator for frontend developers and designers. Preview all 10 CSS filter functions in real time, compare before and after, copy production CSS or Tailwind utilities, and export filtered images."
        inputFormats={["Built-in Sample", "PNG", "JPG", "WebP", "SVG"]}
        outputFormats={["CSS Rule", "Inline Property", "Tailwind Utilities", "PNG / JPG / WebP"]}
        maxFileSize="100 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Start tweaking sliders on the built-in sample scene or upload your own PNG, JPG, or WebP photo.",
          },
          {
            step: "Step 2",
            instruction: "Pick a one-click preset (Vintage, Noir, Vivid, Golden, Arctic) or dial in custom slider values and drag the Before/After divider.",
          },
          {
            step: "Step 3",
            instruction: "Copy the generated CSS rule, property, or Tailwind classes—or download the filtered image in PNG, JPG, or WebP.",
          },
        ]}
        features={[
          {
            title: "All 10 Standard CSS Filters",
            description: "Fine-tune brightness, contrast, saturate, grayscale, sepia, hue-rotate, invert, blur, opacity, and drop-shadow.",
          },
          {
            title: "Interactive Split Comparison",
            description: "Switch to Compare mode and drag the split handle to inspect filtered pixels side by side against the original.",
          },
          {
            title: "CSS, Property & Tailwind Export",
            description: "Copy cross-browser CSS rules (-webkit-filter + filter), minimal declarations, or Tailwind utility classes in one click.",
          },
          {
            title: "Full-Resolution Image Download",
            description: "Bake your active CSS filter stack onto HTML5 Canvas and download the finished image as PNG, JPG, or WebP.",
          },
        ]}
        specifications={[
          { label: "Filter Standard", value: "W3C CSS Filter Effects Level 1" },
          { label: "Supported Functions", value: "10 Functions (incl. drop-shadow)" },
          { label: "Code Outputs", value: "CSS Rule, Declaration, Tailwind" },
          { label: "Image Export", value: "Lossless PNG, JPG, WebP (92%)" },
          { label: "Client Privacy", value: "100% In-Browser Canvas Processing" },
        ]}
        useCases={[
          {
            title: "UI Hover & Hero Image Treatments",
            desc: "Dial in subtle contrast, saturation, or blur treatments for hero banners and card hover states without opening Photoshop.",
          },
          {
            title: "Dark Mode & Theme Adaptation",
            desc: "Use invert(), brightness(), and hue-rotate() combinations to adapt light illustrations and screenshots for dark interfaces.",
          },
          {
            title: "Quick Social & Blog Photo Grading",
            desc: "Apply Vintage, Noir, or Faded Film presets to uploaded photos and export ready-to-publish WebP or PNG graphics.",
          },
        ]}
        faqs={FAQ_ITEMS}
        relatedTools={[
          {
            name: "Image Color Picker",
            href: "/image-tools/color-picker",
            desc: "Sample exact HEX, RGB, and HSL values from any image.",
          },
          {
            name: "Blur & Pixelate Image",
            href: "/image-tools/blur-image",
            desc: "Selectively redact faces, text, or license plates with a brush.",
          },
          {
            name: "Image to Base64",
            href: "/image-tools/image-to-base64",
            desc: "Convert images into inline Data URIs for CSS backgrounds.",
          },
        ]}
      />
    </div>
  );
}
