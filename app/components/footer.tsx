"use client";

import Link from "next/link";
import Image from "next/image";
import { Shield, Sparkles, FileText, BookOpen } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        {/* Brand Banner */}
        <div className="footer-brand-row">
          <div className="footer-brand-info">
            <Link href="/" aria-label="SnapIMG Home">
              <Image
                src="/img/logo-white.svg"
                alt="SnapIMG - Free Online Image Compression and Conversion Tool"
                width={120}
                height={34}
                className="footer-logo-img"
              />
            </Link>
            <span className="footer-brand-tagline">
              {t("footer.tagline", "Online Image, PDF & Developer Tools")}
            </span>
          </div>
        </div>

        {/* 4-Column Directory Grid */}
        <div className="footer-grid-4">
          {/* Column 1: Image Tools */}
          <div>
            <h4 className="footer-col-title">
              <Sparkles size={16} className="text-brand" /> {t("bento.imageTools", "Image Tools")}
            </h4>
            <ul className="footer-links-list">
              <li><Link href="/enhance" className="footer-link">AI Photo Enhancer (4K)</Link></li>
              <li><Link href="/removebg" className="footer-link">AI Background Remover</Link></li>
              <li><Link href="/compressimages" className="footer-link">Compress Images</Link></li>
              <li><Link href="/convertpng" className="footer-link">Convert to PNG</Link></li>
              <li><Link href="/convertjpg" className="footer-link">Convert to JPG</Link></li>
              <li><Link href="/convertwebp" className="footer-link">Convert to WebP</Link></li>
              <li><Link href="/image-tools/heic-to-jpg" className="footer-link">HEIC to JPG Converter</Link></li>
              <li><Link href="/image-tools/heic-to-png" className="footer-link">HEIC to PNG Converter</Link></li>
              <li><Link href="/image-tools/webp-to-png" className="footer-link">WebP to PNG Converter</Link></li>
              <li><Link href="/image-tools/image-cropper" className="footer-link">Image Cropper &amp; Rotator</Link></li>
              <li><Link href="/image-tools/image-resizer" className="footer-link">Image Resizer</Link></li>
              <li><Link href="/image-tools/favicon-generator" className="footer-link">Favicon &amp; ICO Generator</Link></li>
              <li><Link href="/image-tools/svg-to-png" className="footer-link">SVG to PNG (8x Scale)</Link></li>
              <li><Link href="/image-tools/image-to-base64" className="footer-link">Image to Base64 URI</Link></li>
              <li><Link href="/image-tools/passport-photo-maker" className="footer-link">Passport Photo Maker</Link></li>
              <li><Link href="/image-tools/watermark-image" className="footer-link">Watermark Image</Link></li>
              <li><Link href="/image-tools/blur-image" className="footer-link">Blur &amp; Pixelate Image</Link></li>
              <li><Link href="/image-tools/color-picker" className="footer-link">Image Color Picker</Link></li>
              <li><Link href="/image-tools/css-filter-generator" className="footer-link">CSS Filter Generator</Link></li>
              <li><Link href="/image-tools" className="footer-link footer-highlight-link">{t("footer.allImageTools", "All Image Tools")}</Link></li>
            </ul>
          </div>

          {/* Column 2: PDF Tools */}
          <div>
            <h4 className="footer-col-title">
              <FileText size={16} className="text-danger" /> {t("bento.pdfTools", "PDF Tools")}
            </h4>
            <ul className="footer-links-list">
              <li><Link href="/pdf-editor" className="footer-link">{t("tool.pdfEditor", "PDF Editor & Signer")}</Link></li>
              <li><Link href="/pdf-tools/compress-pdf" className="footer-link">{t("tool.compressPdf", "Compress PDF")}</Link></li>
              <li><Link href="/pdf-tools/merge-pdf" className="footer-link">{t("tool.mergePdf", "Merge PDF Documents")}</Link></li>
              <li><Link href="/pdf-tools/split-pdf" className="footer-link">{t("tool.splitPdf", "Split & Extract Pages")}</Link></li>
              <li><Link href="/pdf-tools/rotate-pdf" className="footer-link">{t("tool.rotatePdf", "Rotate PDF Pages")}</Link></li>
              <li><Link href="/pdf-tools/pdf-to-jpg" className="footer-link">{t("tool.pdfToJpg", "PDF to JPG (300 DPI)")}</Link></li>
              <li><Link href="/pdf-tools/pdf-to-png" className="footer-link">{t("tool.pdfToPng", "PDF to PNG (Lossless)")}</Link></li>
              <li><Link href="/pdf-tools/pdf-to-json" className="footer-link">{t("tool.pdfToJson", "PDF to JSON Converter")}</Link></li>
              <li><Link href="/convertpdf" className="footer-link">{t("tool.imagesToPdf", "Image to PDF Converter")}</Link></li>
              <li><Link href="/pdf-tools" className="footer-link footer-highlight-link">{t("footer.allPdfTools", "All PDF Tools")}</Link></li>
            </ul>
          </div>

          {/* Column 3: Developer & Guides */}
          <div>
            <h4 className="footer-col-title">
              <BookOpen size={16} className="text-success" /> {t("footer.resources", "Resources & Guides")}
            </h4>
            <ul className="footer-links-list">
              <li><Link href="/developer" className="footer-link footer-highlight-link">Developer API &amp; Keys</Link></li>
              <li><Link href="/blogs" className="footer-link footer-highlight-link">{t("footer.blog", "Engineering & SEO Blog (52+)")}</Link></li>
              <li><Link href="/guides" className="footer-link">{t("nav.guides", "Guides")}</Link></li>
              <li><Link href="/guides/image-format-guide" className="footer-link">JPG vs PNG vs WebP Guide</Link></li>
              <li><Link href="/guides/image-optimization-guide" className="footer-link">Core Web Vitals SEO Guide</Link></li>
              <li><Link href="/guides/pdf-optimization-guide" className="footer-link">Zero-Knowledge PDF Guide</Link></li>
              <li><Link href="/developer-tools/qr-code-generator" className="footer-link">{t("tool.qrGenerator", "QR Code Generator")}</Link></li>
              <li><Link href="/developer-tools/json-formatter" className="footer-link">{t("tool.jsonFormatter", "JSON Formatter & Validator")}</Link></li>
              <li><Link href="/developer-tools/base64-encoder" className="footer-link">{t("tool.base64Encoder", "Base64 Encoder & Decoder")}</Link></li>
              <li><Link href="/how-it-works" className="footer-link">{t("footer.howItWorks", "How SnapImg Works")}</Link></li>
              <li><Link href="/faq" className="footer-link">{t("footer.faq", "Frequently Asked Questions")}</Link></li>
              <li><Link href="/all-tools" className="footer-link footer-highlight-link">{t("footer.completeHub", "Complete Tools Hub")}</Link></li>
            </ul>
          </div>

          {/* Column 4: Trust & Compliance */}
          <div>
            <h4 className="footer-col-title">
              <Shield size={16} /> {t("footer.trust", "Trust & Legal")}
            </h4>
            <ul className="footer-links-list">
              <li><Link href="/about" className="footer-link">{t("footer.about", "About SnapImg")}</Link></li>
              <li><Link href="/security" className="footer-link">{t("footer.security", "Security & Data Processing")}</Link></li>
              <li><Link href="/privacy-policy" className="footer-link">{t("footer.privacy", "Privacy Policy")}</Link></li>
              <li><Link href="/terms" className="footer-link">{t("footer.terms", "Terms of Service")}</Link></li>
              <li><Link href="/cookie-policy" className="footer-link">{t("footer.cookies", "Cookie Policy")}</Link></li>
              <li><Link href="/acceptable-use" className="footer-link">{t("footer.acceptableUse", "Acceptable Use Policy")}</Link></li>
              <li><Link href="/disclaimer" className="footer-link">{t("footer.disclaimer", "Service Disclaimer")}</Link></li>
              <li><Link href="/contact" className="footer-link">{t("footer.contact", "Contact & Support")}</Link></li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="footer-bottom-bar">
          <p className="footer-copy-text">
            &copy; {currentYear} SnapIMG. {t("footer.copyright", "All rights reserved. Files and documents are processed locally on your client machine with zero server storage.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
