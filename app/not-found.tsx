import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/arc/button/button";

export const metadata: Metadata = {
  title: "404 - Page Not Found | SnapIMG",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <div className="error-page-wrapper">
      <div className="error-card">
        <div className="error-code">404</div>
        <h2>Page Not Found</h2>
        <p className="error-message">
          The link you followed may be broken or the page may have been moved.
        </p>
        <Link href="/">
          <Button variant="primary" size="lg" type="button">
            Go Back Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
