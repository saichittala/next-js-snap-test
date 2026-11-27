"use client";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/arc/badge/badge";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      <div className="footer-main">
        <div className="footer-sub">
          <Link href="/" aria-label="SnapIMG Home">
            <Image
              src="/img/logo.svg"
              alt="SnapIMG - Free Online Image Compression and Conversion Tool"
              width={100}
              height={32}
            />
          </Link>
          <span className="footer-text">
            Client-side image compression & format conversion (JPG, PNG, WebP, PDF)
          </span>
          <Badge tone="success" size="sm" pill dot>
            100% In-Browser Private
          </Badge>
        </div>
        <div className="footer-sub">
          <Link href="/privacy-policy" className="footer-link">
            Privacy Policy
          </Link>
          <Link href="/terms" className="footer-link">
            Terms of Use
          </Link>
        </div>
      </div>
      <p className="copyrights-text">
        &copy; {currentYear} SnapIMG. All processing is executed client-side. No images are stored on remote servers.
      </p>
    </footer>
  );
}
