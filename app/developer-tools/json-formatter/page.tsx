import type { Metadata } from "next";
import JsonFormatterClient from "./JsonFormatterClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free JSON Formatter & Validator — Beautify & Minify Online | SnapImg",
  description:
    "Format, beautify, minify, and validate JSON online for free. Fast syntax error detection, customizable indentation, and 100% private client-side processing.",
  alternates: {
    canonical: "https://snapimg.site/developer-tools/json-formatter",
  },
  keywords: [
    "json formatter",
    "json beautifier",
    "json validator",
    "minify json",
    "format json online",
    "pretty print json",
    "json parser online",
    "clean json"
  ],
  openGraph: {
    title: "Free JSON Formatter & Validator — Beautify & Minify Online | SnapImg",
    description: "Format, beautify, and validate JSON code online. Instant error highlighting and zero server transmission.",
    url: "https://snapimg.site/developer-tools/json-formatter",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg JSON Formatter & Validator",
  operatingSystem: "All",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser JSON formatter, beautifier, minifier, and validator with real-time syntax error checking.",
};

const FAQ_ITEMS = [
  {
    q: "Is my JSON data sent to a server?",
    a: "No. The JSON formatting, minification, and validation are performed entirely inside your local browser via native JavaScript V8 parsing. Your configuration files and confidential payloads never leave your computer.",
  },
  {
    q: "How does the JSON validator detect errors?",
    a: "SnapImg parses the payload using native RFC 8259 compliance standards. If a syntax error is discovered (such as a trailing comma, unquoted key, or missing bracket), the tool displays the precise error reason.",
  },
  {
    q: "What is the difference between Beautifying and Minifying JSON?",
    a: "Beautifying adds newlines and indentation (2 or 4 spaces) to make nested structures human-readable. Minifying removes all unnecessary whitespace, tabs, and line breaks to minimize payload size for network transfers.",
  },
  {
    q: "Can this tool handle large JSON files (e.g. 20MB+)?",
    a: "Yes. Because execution occurs directly in your browser's high-speed JavaScript engine without network latency, multi-megabyte JSON payloads parse and format within milliseconds.",
  },
];

export default function JsonFormatterPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free JSON Formatter & Validator</h1>
        <p className="tool-hero-desc">
          Beautify, indent, minify, and validate JSON payloads instantly. Detect syntax mistakes, inspect API payloads, and keep your confidential data 100% private.
        </p>
      </div>

      <JsonFormatterClient />

      <ToolSeoContent
        toolName="JSON Formatter & Validator"
        category="Developer Tools"
        description="High-speed client-side JSON parser, beautifier, and validator designed for developers, DevOps engineers, and API integrators with zero external data transmission."
        inputFormats={["JSON (Raw Text, Minified, Unformatted)"]}
        outputFormats={["Formatted JSON (2 or 4 Spaces)", "Minified JSON (.json File)"]}
        maxFileSize="100 MB text string"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Paste your raw JSON text into the code editor or click 'Sample Data' to test.",
          },
          {
            step: "Step 2",
            instruction: "Click 'Beautify JSON' to format with indentation or 'Minify / Compact' to strip whitespace.",
          },
          {
            step: "Step 3",
            instruction: "Verify validity with the real-time status banner, copy the result, or download as a .json file.",
          },
        ]}
        features={[
          "RFC 8259 compliant parsing with real-time syntax validation and error diagnostics",
          "One-click switching between 2-space indentation, 4-space indentation, and compact minification",
          "Zero-latency browser V8 engine execution capable of handling massive payloads",
          "Strict zero-storage architecture keeping sensitive production configurations and API tokens private",
        ]}
        specifications={[
          { label: "Compliance Standard", value: "RFC 8259 / ECMA-404 JSON Specification" },
          { label: "Formatting Modes", value: "2 Spaces, 4 Spaces, Minified Single-Line" },
          { label: "Data Safety", value: "100% Client-Side In-Memory Execution" },
          { label: "Export Capabilities", value: "Clipboard Copy & .json File Download" },
          { label: "Pricing & Usage", value: "Completely Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "API Debugging & Inspection",
            desc: "Format dense single-line REST or GraphQL API responses into clean, readable JSON trees to debug payloads.",
          },
          {
            title: "Config File Management",
            desc: "Clean up package.json, tsconfig.json, or Docker/Kubernetes config maps before committing to Git repositories.",
          },
          {
            title: "Web Performance Minification",
            desc: "Strip unnecessary whitespace from production JSON feeds and static data assets to shave valuable kilobytes off page loads.",
          },
          {
            title: "Syntax Sanity Checks",
            desc: "Identify elusive syntax bugs like trailing commas or unescaped double quotes that break production microservices.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Trailing comma syntax error",
            solution: "Standard JSON does not allow trailing commas after the last array item or object property. Remove the final comma before formatting.",
          },
          {
            title: "Single quotes vs double quotes",
            solution: "JSON specification requires double quotes (\") around string keys and string values. Single quotes (') will produce an invalid syntax error.",
          },
          {
            title: "Pasting JavaScript object literal",
            solution: "If your input lacks quotation marks around keys (e.g. { name: 'value' }), it is JavaScript rather than strict JSON. Wrap keys in double quotes.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Base64 Encoder", href: "/developer-tools/base64-encoder", desc: "Encode and decode text and binary data into Base64" },
          { name: "Image to Base64", href: "/image-tools/image-to-base64", desc: "Convert graphics into inline Data URIs" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
          { name: "All Tools Directory", href: "/all-tools", desc: "Browse all media and developer utilities" },
        ]}
      />
    </div>
  );
}
