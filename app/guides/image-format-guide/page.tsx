import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/arc/button/button";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "The Comprehensive Web Image Format Guide: JPG vs PNG vs WebP vs AVIF | SnapImg",
  description:
    "An in-depth technical analysis comparing JPG, PNG, WebP, and AVIF image formats. Learn about compression algorithms, transparency channels, color gamuts, and browser support.",
  alternates: {
    canonical: "https://snapimg.site/guides/image-format-guide",
  },
  keywords: [
    "jpg vs png vs webp",
    "image format guide",
    "webp vs avif",
    "png vs webp",
    "best image format for web",
    "lossy vs lossless compression",
    "modern web images"
  ],
};

export default function ImageFormatGuidePage() {
  return (
    <article className="doc-page-container">
      <Link href="/guides" className="guide-back-link">
        <Button variant="secondary" size="md" type="button">
          <ArrowLeft size={16} /> Back to Guides
        </Button>
      </Link>

      <header className="doc-header">
        <div className="guide-pill-badge">
          Format Deep Dive • 8 min read
        </div>
        <h1>The Comprehensive Web Image Format Guide: JPG vs PNG vs WebP vs AVIF</h1>
        <p className="tool-header-desc">
          Understanding the compression mechanics, transparency models, and performance trade-offs of modern image codecs to maximize site speed and visual fidelity.
        </p>
      </header>

      <section className="doc-section">
        <h2>Executive Summary: Which Format Should You Choose?</h2>
        <p>
          Selecting the ideal image format for the web is no longer a simple binary choice between JPEG and PNG. The advent of modern codecs—specifically <strong>WebP</strong> (developed by Google) and <strong>AVIF</strong> (developed by the Alliance for Open Media)—has fundamentally changed digital media optimization.
        </p>
        <ul className="doc-bullet-list">
          <li>
            <strong>Choose WebP:</strong> As the universal default for all web production photography, banners, and illustrations. It provides 25%–35% superior compression compared to JPEG and supports 8-bit alpha transparency.
          </li>
          <li>
            <strong>Choose PNG:</strong> When flawless pixel-exact reproduction, lossless line art, or screenshots with fine typography are mandatory.
          </li>
          <li>
            <strong>Choose JPEG:</strong> For backward compatibility with legacy desktop email clients, older embedded devices, or when delivering files for raw photographic printing.
          </li>
          <li>
            <strong>Choose AVIF:</strong> For cutting-edge web applications targeting modern Chromium, Safari, and Firefox browsers where maximum byte reduction (up to 50% smaller than JPEG) is needed.
          </li>
        </ul>
      </section>

      {/* Comparison Table */}
      <section className="doc-section">
        <h2>Technical Specification Matrix</h2>
        <div className="tool-table-container">
          <table className="tool-specs-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>JPEG / JPG</th>
                <th>PNG</th>
                <th>WebP (Recommended)</th>
                <th>AVIF</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Compression Type</strong></td>
                <td>Lossy only</td>
                <td>Lossless only</td>
                <td><strong>Lossy & Lossless</strong></td>
                <td>Lossy & Lossless</td>
              </tr>
              <tr>
                <td><strong>Alpha Transparency</strong></td>
                <td>No</td>
                <td>Yes (8-bit alpha)</td>
                <td><strong>Yes (8-bit alpha)</strong></td>
                <td>Yes (Full alpha)</td>
              </tr>
              <tr>
                <td><strong>Relative File Size</strong></td>
                <td>Baseline (100%)</td>
                <td>Large (+150% - 300%)</td>
                <td><strong>Small (-30% vs JPEG)</strong></td>
                <td>Smallest (-50% vs JPEG)</td>
              </tr>
              <tr>
                <td><strong>Global Browser Support</strong></td>
                <td>100%</td>
                <td>100%</td>
                <td><strong>97.8% (All Modern)</strong></td>
                <td>93.4%</td>
              </tr>
              <tr>
                <td><strong>Animation Support</strong></td>
                <td>No</td>
                <td>APNG (Limited)</td>
                <td><strong>Yes (Animated WebP)</strong></td>
                <td>Yes (AVIF Image Sequence)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="doc-section">
        <h2>JPEG / JPG: The Battle-Tested Standard</h2>
        <p>
          First standardized in 1992, the Joint Photographic Experts Group format employs Discrete Cosine Transform (DCT) mathematical compression. JPEG divides images into 8x8 pixel blocks and discards high-frequency chrominance data that the human eye is least sensitive to.
        </p>
        <p>
          <strong>Advantages:</strong> Unrivaled universal compatibility across every smartphone, television, email client, and operating system in existence.
        </p>
        <p>
          <strong>Disadvantages:</strong> Lack of alpha transparency support; high susceptibility to blocking and ringing artifacts around sharp text or vector edges.
        </p>
      </section>

      <section className="doc-section">
        <h2>PNG: Uncompromising Lossless Clarity</h2>
        <p>
          Portable Network Graphics (PNG) was created as a patent-free replacement for GIF in 1996. It uses the DEFLATE algorithm (LZ77 combined with Huffman coding) alongside 2D predictor filters.
        </p>
        <p>
          <strong>Advantages:</strong> Lossless quality guarantees zero compression noise. The 8-bit alpha channel enables smooth feathered drop shadows over any webpage background.
        </p>
        <p>
          <strong>Disadvantages:</strong> Inefficient for photographs. A complex photographic image saved as a PNG can easily be 5x to 10x larger than an equivalent quality WebP file.
        </p>
      </section>

      <section className="doc-section">
        <h2>WebP: The Modern Web Workhorse</h2>
        <p>
          WebP uses intra-frame predictive coding derived from the VP8 video codec. By predicting pixel blocks from adjacent pixels and encoding only the residual difference, WebP achieves exceptional compression efficiency.
        </p>
        <p>
          <strong>Why WebP wins for web developers:</strong> You no longer need to decide between transparency (PNG) and small file size (JPEG). WebP provides both. A transparent graphic converted to lossy WebP often shrinks by 70% compared to PNG while looking identical to users.
        </p>
      </section>

      {/* Relevant Tools Banner */}
      <div className="contact-card">
        <h3 className="hub-card-title">Convert Your Images With SnapImg</h3>
        <p className="contact-desc">
          Try our high-speed, zero-upload in-browser converters to optimize your web assets right now:
        </p>
        <div className="wrap-actions-row">
          <Link href="/convertwebp">
            <Button variant="primary" size="md">
              Convert to WebP
            </Button>
          </Link>
          <Link href="/convertpng">
            <Button variant="secondary" size="md">
              Convert to PNG
            </Button>
          </Link>
          <Link href="/convertjpg">
            <Button variant="secondary" size="md">
              Convert to JPG
            </Button>
          </Link>
          <Link href="/compressimages">
            <Button variant="secondary" size="md">
              Compress Images
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
