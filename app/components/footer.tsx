"use client";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/arc/badge/badge";
import { Shield, Sparkles, FileText, BookOpen } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", paddingTop: "3.5rem", paddingBottom: "2.5rem" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.5rem" }}>
        {/* Brand Banner */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.5rem", paddingBottom: "2.5rem", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" }}>
            <Link href="/" aria-label="SnapIMG Home">
              <Image
                src="/img/logo.svg"
                alt="SnapIMG - Free Online Image Compression and Conversion Tool"
                width={120}
                height={34}
                style={{ height: "30px", width: "auto" }}
              />
            </Link>
            <span style={{ fontSize: "0.875rem", color: "#64748b" }}>
              Private Client-Side Digital Media &amp; PDF Processing Platform
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Badge tone="success" size="sm" pill dot>
              100% Zero-Storage Architecture
            </Badge>
          </div>
        </div>

        {/* 4-Column Directory Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "2.5rem", padding: "3rem 0 2.5rem" }}>
          {/* Column 1: Image Tools */}
          <div>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 1.25rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Sparkles size={16} color="#2563eb" /> Image Tools
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.875rem" }}>
              <li><Link href="/enhance" className="footer-link">AI Photo Enhancer (4K)</Link></li>
              <li><Link href="/removebg" className="footer-link">AI Background Remover</Link></li>
              <li><Link href="/compressimages" className="footer-link">Compress Images</Link></li>
              <li><Link href="/convertpng" className="footer-link">Convert to PNG</Link></li>
              <li><Link href="/convertjpg" className="footer-link">Convert to JPG</Link></li>
              <li><Link href="/convertwebp" className="footer-link">Convert to WebP</Link></li>
              <li><Link href="/image-tools/image-resizer" className="footer-link">Image Resizer</Link></li>
              <li><Link href="/image-tools/svg-to-png" className="footer-link">SVG to PNG (8x Scale)</Link></li>
              <li><Link href="/image-tools/image-to-base64" className="footer-link">Image to Base64 URI</Link></li>
              <li><Link href="/image-tools" className="footer-link" style={{ fontWeight: 600, color: "#2563eb" }}>All Image Tools →</Link></li>
            </ul>
          </div>

          {/* Column 2: PDF Tools */}
          <div>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 1.25rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <FileText size={16} color="#dc2626" /> PDF Tools
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.875rem" }}>
              <li><Link href="/pdf-editor" className="footer-link">PDF Editor &amp; Signer</Link></li>
              <li><Link href="/pdf-tools/merge-pdf" className="footer-link">Merge PDF Documents</Link></li>
              <li><Link href="/pdf-tools/split-pdf" className="footer-link">Split &amp; Extract Pages</Link></li>
              <li><Link href="/pdf-tools/pdf-to-jpg" className="footer-link">PDF to JPG (300 DPI)</Link></li>
              <li><Link href="/pdf-tools/pdf-to-png" className="footer-link">PDF to PNG (Lossless)</Link></li>
              <li><Link href="/convertpdf" className="footer-link">Image to PDF Converter</Link></li>
              <li><Link href="/pdf-tools" className="footer-link" style={{ fontWeight: 600, color: "#dc2626" }}>All PDF Tools →</Link></li>
            </ul>
          </div>

          {/* Column 3: Developer & Guides */}
          <div>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 1.25rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <BookOpen size={16} color="#059669" /> Resources &amp; Guides
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.875rem" }}>
              <li><Link href="/guides/image-format-guide" className="footer-link">JPG vs PNG vs WebP Guide</Link></li>
              <li><Link href="/guides/image-optimization-guide" className="footer-link">Core Web Vitals SEO Guide</Link></li>
              <li><Link href="/guides/pdf-optimization-guide" className="footer-link">Zero-Knowledge PDF Guide</Link></li>
              <li><Link href="/developer-tools/json-formatter" className="footer-link">JSON Formatter &amp; Validator</Link></li>
              <li><Link href="/developer-tools/base64-encoder" className="footer-link">Base64 Encoder &amp; Decoder</Link></li>
              <li><Link href="/how-it-works" className="footer-link">How SnapImg Works</Link></li>
              <li><Link href="/faq" className="footer-link">Frequently Asked Questions</Link></li>
              <li><Link href="/all-tools" className="footer-link" style={{ fontWeight: 600, color: "#059669" }}>Complete Tools Hub →</Link></li>
            </ul>
          </div>

          {/* Column 4: Trust & Compliance */}
          <div>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 1.25rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Shield size={16} color="#475569" /> Trust &amp; Legal
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.65rem", fontSize: "0.875rem" }}>
              <li><Link href="/about" className="footer-link">About SnapImg</Link></li>
              <li><Link href="/security" className="footer-link">Security &amp; Data Processing</Link></li>
              <li><Link href="/privacy-policy" className="footer-link">Privacy Policy</Link></li>
              <li><Link href="/terms" className="footer-link">Terms of Service</Link></li>
              <li><Link href="/cookie-policy" className="footer-link">Cookie Policy</Link></li>
              <li><Link href="/acceptable-use" className="footer-link">Acceptable Use Policy</Link></li>
              <li><Link href="/disclaimer" className="footer-link">Service Disclaimer</Link></li>
              <li><Link href="/contact" className="footer-link">Contact &amp; Support</Link></li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div style={{ paddingTop: "2rem", borderTop: "1px solid #f1f5f9", textAlign: "center", fontSize: "0.8125rem", color: "#64748b", lineHeight: 1.6 }}>
          <p style={{ margin: "0 0 0.5rem" }}>
            &copy; {currentYear} SnapIMG. All rights reserved. Files and documents are processed locally on your client machine with zero server storage.
          </p>
          <p style={{ margin: 0, fontSize: "0.75rem", color: "#94a3b8" }}>
            SnapImg operates in full compliance with Google Ads Destination and User Safety Policies. No deceptive downloads or unsolicited tracking.
          </p>
        </div>
      </div>
    </footer>
  );
}
