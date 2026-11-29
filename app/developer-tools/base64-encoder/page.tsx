import type { Metadata } from "next";
import Base64EncoderClient from "./Base64EncoderClient";
import ToolSeoContent from "@/app/components/ToolSeoContent";

export const metadata: Metadata = {
  title: "Free Base64 Encoder & Decoder — Text, Binary & File Conversion | SnapImg",
  description:
    "Encode and decode Base64 online for free. Support for UTF-8 strings, arbitrary binary files, and SSL certificates with instant client-side execution and 100% privacy.",
  alternates: {
    canonical: "https://snapimg.site/developer-tools/base64-encoder",
  },
  keywords: [
    "base64 encoder",
    "base64 decoder",
    "encode base64 online",
    "decode base64 online",
    "text to base64",
    "file to base64",
    "utf8 base64",
    "base64 converter"
  ],
  openGraph: {
    title: "Free Base64 Encoder & Decoder — Text, Binary & File Conversion | SnapImg",
    description: "Encode text and files into Base64 or decode Base64 back into plain text. 100% client-side.",
    url: "https://snapimg.site/developer-tools/base64-encoder",
    siteName: "SnapIMG",
    type: "website",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SnapImg Base64 Encoder & Decoder",
  operatingSystem: "All",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description: "Free in-browser UTF-8 Base64 encoder and decoder for text strings and binary files.",
};

const FAQ_ITEMS = [
  {
    q: "Does this Base64 tool properly support emojis and international UTF-8 characters?",
    a: "Yes. Standard JavaScript `btoa()` fails on multi-byte characters like emojis and non-Latin alphabets. SnapImg implements a modern `TextEncoder` and `TextDecoder` pipeline ensuring complete UTF-8 compliance without mojibake or corrupt characters.",
  },
  {
    q: "Can I encode binary files like SSL certificates and audio clips?",
    a: "Yes. Switch to the 'Encode File to Base64' tab to upload any arbitrary binary file. The tool will parse the raw binary stream and output RFC 4648 compliant Base64.",
  },
  {
    q: "Is any data uploaded to a server when encoding or decoding?",
    a: "No. All encoding and decoding operations execute entirely inside your local browser's memory. No text, tokens, or files are ever sent across the network.",
  },
  {
    q: "What is Base64 padding and what do the trailing '=' signs mean?",
    a: "Base64 encodes data in 6-bit chunks. When the input byte count is not an exact multiple of 3, '=' padding characters are appended to the end of the string to ensure the final block has 4 characters.",
  },
];

export default function Base64EncoderPage() {
  return (
    <div className="tool-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">Free Base64 Encoder & Decoder</h1>
        <p className="tool-hero-desc">
          Convert plain text and binary files into Base64 strings or decode Base64 back to readable text. Full UTF-8 support with zero data transmission.
        </p>
      </div>

      <Base64EncoderClient />

      <ToolSeoContent
        toolName="Base64 Encoder & Decoder"
        category="Developer Tools"
        description="Two-way RFC 4648 compliant Base64 translation engine featuring complete UTF-8 multi-byte character support and direct binary file encoding with client-side isolation."
        inputFormats={["Plain Text (UTF-8)", "Base64 Text", "Binary Files (Certificates, Audio, Images)"]}
        outputFormats={["Base64 Encoded Text", "Decoded UTF-8 Text", ".txt File Export"]}
        maxFileSize="50 MB per file"
        howToSteps={[
          {
            step: "Step 1",
            instruction: "Select whether you want to Encode Text, Decode Base64, or Encode a File from the top tabs.",
          },
          {
            step: "Step 2",
            instruction: "Enter your input content into the editor or upload your binary file.",
          },
          {
            step: "Step 3",
            instruction: "Click the action button to process and copy the output or save as a .txt file.",
          },
        ]}
        features={[
          "Full UTF-8 multi-byte encoding ensuring non-Latin alphabets and emojis convert without corruption",
          "Arbitrary binary file encoding supporting SSL certificates, keys, audio clips, and documents",
          "Zero server transfers — 100% private in-browser memory execution for confidential data",
          "Automatic padding correction and whitespace sanitization during decoding",
        ]}
        specifications={[
          { label: "Standard", value: "RFC 4648 Base64 Specification" },
          { label: "Character Encoding", value: "Unicode UTF-8 via TextEncoder API" },
          { label: "Processing Mode", value: "100% Client-Side In-Memory" },
          { label: "File Upload Limit", value: "Up to 50 MB" },
          { label: "Pricing", value: "Completely Free & Unlimited" },
        ]}
        useCases={[
          {
            title: "API Authentication Tokens",
            desc: "Generate Basic Auth header strings (username:password encoded in Base64) for cURL commands and Postman requests.",
          },
          {
            title: "SSL / TLS Certificate Packaging",
            desc: "Encode raw PEM or DER certificate chains into single-line Base64 strings for Kubernetes secret configurations.",
          },
          {
            title: "Data Obfuscation & Webhooks",
            desc: "Safely transmit structured binary or string data through URL query parameters or HTTP webhooks.",
          },
          {
            title: "Decoding Mystery Payloads",
            desc: "Instantly decode unknown Base64 blobs found in network logs or JWT token segments.",
          },
        ]}
        troubleshootingTips={[
          {
            title: "Invalid character error when decoding",
            solution: "Ensure your input only contains valid Base64 characters (A-Z, a-z, 0-9, +, /, and =). Remove any non-base64 header tags.",
          },
          {
            title: "Garbled characters in decoded text",
            solution: "If the output shows strange symbols, the original data was likely compressed binary or a compiled file rather than UTF-8 text.",
          },
          {
            title: "URL-safe vs standard Base64",
            solution: "Standard Base64 uses '+' and '/'. If your string uses '-' and '_', it is URL-Safe Base64. Replace '-' with '+' and '_' with '/' before decoding.",
          },
        ]}
        faqItems={FAQ_ITEMS}
        relatedTools={[
          { name: "Image to Base64", href: "/image-tools/image-to-base64", desc: "Convert images to HTML Data URIs" },
          { name: "JSON Formatter", href: "/developer-tools/json-formatter", desc: "Beautify, minify, and validate JSON payloads" },
          { name: "Image Resizer", href: "/image-tools/image-resizer", desc: "Scale dimensions in pixels or percentages" },
          { name: "All Tools Directory", href: "/all-tools", desc: "Explore all media tools" },
        ]}
      />
    </div>
  );
}
