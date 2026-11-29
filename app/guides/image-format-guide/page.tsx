import type { Metadata } from "next";
import Link from "next/link";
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
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "3rem 1.5rem", lineHeight: 1.7, color: "#334155" }}>
      <Link
        href="/guides"
        style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "#64748b", textDecoration: "none", fontSize: "0.9rem", fontWeight: 600, marginBottom: "1.5rem" }}
      >
        <ArrowLeft size={16} /> Back to Guides
      </Link>

      <header style={{ marginBottom: "2.5rem" }}>
        <div style={{ display: "inline-block", background: "#eff6ff", color: "#2563eb", padding: "0.3rem 0.8rem", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 700, marginBottom: "0.75rem" }}>
          Format Deep Dive • 8 min read
        </div>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em", margin: "0 0 1rem", lineHeight: 1.25 }}>
          The Comprehensive Web Image Format Guide: JPG vs PNG vs WebP vs AVIF
        </h1>
        <p style={{ fontSize: "1.15rem", color: "#64748b" }}>
          Understanding the compression mechanics, transparency models, and performance trade-offs of modern image codecs to maximize site speed and visual fidelity.
        </p>
      </header>

      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          Executive Summary: Which Format Should You Choose?
        </h2>
        <p>
          Selecting the ideal image format for the web is no longer a simple binary choice between JPEG and PNG. The advent of modern codecs—specifically <strong>WebP</strong> (developed by Google) and <strong>AVIF</strong> (developed by the Alliance for Open Media)—has fundamentally changed digital media optimization.
        </p>
        <ul style={{ paddingLeft: "1.5rem", marginTop: "1rem" }}>
          <li style={{ marginBottom: "0.5rem" }}>
            <strong>Choose WebP:</strong> As the universal default for all web production photography, banners, and illustrations. It provides 25%–35% superior compression compared to JPEG and supports 8-bit alpha transparency.
          </li>
          <li style={{ marginBottom: "0.5rem" }}>
            <strong>Choose PNG:</strong> When flawless pixel-exact reproduction, lossless line art, or screenshots with fine typography are mandatory.
          </li>
          <li style={{ marginBottom: "0.5rem" }}>
            <strong>Choose JPEG:</strong> For backward compatibility with legacy desktop email clients, older embedded devices, or when delivering files for raw photographic printing.
          </li>
          <li style={{ marginBottom: "0.5rem" }}>
            <strong>Choose AVIF:</strong> For cutting-edge web applications targeting modern Chromium, Safari, and Firefox browsers where maximum byte reduction (up to 50% smaller than JPEG) is needed.
          </li>
        </ul>
      </section>

      {/* Comparison Table */}
      <section style={{ marginBottom: "3rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          Technical Specification Matrix
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", textAlign: "left", border: "1px solid #e2e8f0" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "2px solid #cbd5e1" }}>
                <th style={{ padding: "0.85rem 1rem", fontWeight: 700, color: "#1e293b" }}>Feature</th>
                <th style={{ padding: "0.85rem 1rem", fontWeight: 700, color: "#1e293b" }}>JPEG / JPG</th>
                <th style={{ padding: "0.85rem 1rem", fontWeight: 700, color: "#1e293b" }}>PNG</th>
                <th style={{ padding: "0.85rem 1rem", fontWeight: 700, color: "#2563eb" }}>WebP (Recommended)</th>
                <th style={{ padding: "0.85rem 1rem", fontWeight: 700, color: "#1e293b" }}>AVIF</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "0.85rem 1rem", fontWeight: 600 }}>Compression Type</td>
                <td style={{ padding: "0.85rem 1rem" }}>Lossy only</td>
                <td style={{ padding: "0.85rem 1rem" }}>Lossless only</td>
                <td style={{ padding: "0.85rem 1rem", color: "#2563eb", fontWeight: 600 }}>Lossy & Lossless</td>
                <td style={{ padding: "0.85rem 1rem" }}>Lossy & Lossless</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e2e8f0", background: "#fcfdfe" }}>
                <td style={{ padding: "0.85rem 1rem", fontWeight: 600 }}>Alpha Transparency</td>
                <td style={{ padding: "0.85rem 1rem", color: "#ef4444" }}>No</td>
                <td style={{ padding: "0.85rem 1rem", color: "#16a34a" }}>Yes (8-bit alpha)</td>
                <td style={{ padding: "0.85rem 1rem", color: "#16a34a", fontWeight: 600 }}>Yes (8-bit alpha)</td>
                <td style={{ padding: "0.85rem 1rem", color: "#16a34a" }}>Yes (Full alpha)</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={{ padding: "0.85rem 1rem", fontWeight: 600 }}>Relative File Size</td>
                <td style={{ padding: "0.85rem 1rem" }}>Baseline (100%)</td>
                <td style={{ padding: "0.85rem 1rem" }}>Large (+150% - 300%)</td>
                <td style={{ padding: "0.85rem 1rem", color: "#2563eb", fontWeight: 600 }}>Small (-30% vs JPEG)</td>
                <td style={{ padding: "0.85rem 1rem" }}>Smallest (-50% vs JPEG)</td>
              </tr>
              <tr style={{ borderBottom: "1px solid #e2e8f0", background: "#fcfdfe" }}>
                <td style={{ padding: "0.85rem 1rem", fontWeight: 600 }}>Global Browser Support</td>
                <td style={{ padding: "0.85rem 1rem" }}>100%</td>
                <td style={{ padding: "0.85rem 1rem" }}>100%</td>
                <td style={{ padding: "0.85rem 1rem", color: "#2563eb", fontWeight: 600 }}>97.8% (All Modern)</td>
                <td style={{ padding: "0.85rem 1rem" }}>93.4%</td>
              </tr>
              <tr>
                <td style={{ padding: "0.85rem 1rem", fontWeight: 600 }}>Animation Support</td>
                <td style={{ padding: "0.85rem 1rem", color: "#ef4444" }}>No</td>
                <td style={{ padding: "0.85rem 1rem" }}>APNG (Limited)</td>
                <td style={{ padding: "0.85rem 1rem", color: "#16a34a", fontWeight: 600 }}>Yes (Animated WebP)</td>
                <td style={{ padding: "0.85rem 1rem", color: "#16a34a" }}>Yes (AVIF Image Sequence)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          JPEG / JPG: The Battle-Tested Standard
        </h2>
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

      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          PNG: Uncompromising Lossless Clarity
        </h2>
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

      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, color: "#0f172a", margin: "1.5rem 0 1rem" }}>
          WebP: The Modern Web Workhorse
        </h2>
        <p>
          WebP uses intra-frame predictive coding derived from the VP8 video codec. By predicting pixel blocks from adjacent pixels and encoding only the residual difference, WebP achieves exceptional compression efficiency.
        </p>
        <p>
          <strong>Why WebP wins for web developers:</strong> You no longer need to decide between transparency (PNG) and small file size (JPEG). WebP provides both. A transparent graphic converted to lossy WebP often shrinks by 70% compared to PNG while looking identical to users.
        </p>
      </section>

      {/* Relevant Tools Banner */}
      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "1.5rem", marginTop: "2rem" }}>
        <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.1rem", fontWeight: 700, color: "#1e293b" }}>
          Convert Your Images With SnapImg
        </h3>
        <p style={{ margin: "0 0 1rem", fontSize: "0.9rem", color: "#64748b" }}>
          Try our high-speed, zero-upload in-browser converters to optimize your web assets right now:
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/convertwebp" className="btn-primary" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Convert to WebP
          </Link>
          <Link href="/convertpng" className="btn-outline-sm" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Convert to PNG
          </Link>
          <Link href="/convertjpg" className="btn-outline-sm" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Convert to JPG
          </Link>
          <Link href="/compressimages" className="btn-ghost-sm" style={{ textDecoration: "none", fontSize: "0.85rem", padding: "0.45rem 0.9rem" }}>
            Compress Images
          </Link>
        </div>
      </div>
    </div>
  );
}
