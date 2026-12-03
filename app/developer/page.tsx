import type { Metadata } from "next";
import DeveloperDashboardClient from "./DeveloperDashboardClient";

export const metadata: Metadata = {
  title: "Developer API Platform & Dashboard | SnapIMG",
  description:
    "Generate SnapIMG API keys, monitor real-time usage, and integrate image compression, conversion, resizing, cropping, rotation, and enhancement into your apps.",
};

export default function DeveloperPage() {
  return (
    <div className="tool-page-wrapper">
      <div className="tool-hero-header">
        <h1 className="tool-hero-title">SnapIMG Developer API</h1>
        <p className="tool-hero-desc">
          Generate secure API keys, inspect real-time request analytics, and integrate SnapIMG&apos;s image-processing engine into any product.
        </p>
      </div>

      <DeveloperDashboardClient />
    </div>
  );
}
