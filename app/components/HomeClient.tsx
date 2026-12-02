"use client";

import { UploadCloud, Sliders, Download, Layers, Sparkles, Eraser, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import StudioWorkspace from "./StudioWorkspace";
import BentoToolsGrid from "./BentoToolsGrid";
import FaqAccordion from "./FaqAccordion";
import HomeSeoGuide from "./HomeSeoGuide";
import BlogsSection from "./BlogsSection";

interface FaqItem {
  q: string;
  a: string;
}

export default function HomeClient({ faqs }: { faqs: FaqItem[] }) {
  const { t } = useLanguage();

  const whyChooseItems = [
    {
      title: t("why.1.title", "All-in-One Studio on Home"),
      desc: t("why.1.desc", "Switch seamlessly between AI enhancement, background removal, compression, and conversion without page reloads."),
      icon: Layers,
    },
    {
      title: t("why.2.title", "AI Super-Resolution & Face Restore"),
      desc: t("why.2.desc", "Studio-grade photo restoration preserving natural epidermal micro-textures without plastic waxy skin."),
      icon: Sparkles,
    },
    {
      title: t("why.3.title", "Hair-Level Background Removal"),
      desc: t("why.3.desc", "Powered by precision neural edge segmentation for clean transparent PNG cutouts."),
      icon: Eraser,
    },
    {
      title: t("why.4.title", "100% Private & In-Browser"),
      desc: t("why.4.desc", "Conversion and compression run client-side using Web APIs. Your images stay on your device."),
      icon: ShieldCheck,
    },
  ];

  const howToSteps = [
    {
      step: "01",
      title: t("howto.1.title", "Select Tool & Upload"),
      desc: t("howto.1.desc", "Choose any tool from the left rail and drop your JPG, PNG, or WebP files."),
      icon: UploadCloud,
    },
    {
      step: "02",
      title: t("howto.2.title", "Tune Parameters"),
      desc: t("howto.2.desc", "Adjust quality sliders, enhancement strength, or choose background colors."),
      icon: Sliders,
    },
    {
      step: "03",
      title: t("howto.3.title", "Instant Download"),
      desc: t("howto.3.desc", "Download single converted images or grab everything in an optimized ZIP archive."),
      icon: Download,
    },
  ];

  return (
    <main>
      {/* Studio Hero Section */}
      <section className="hero-section">
        <div className="hero-title-container">
          <h1 className="hero-title">
            {t("hero.title", "Your complete image optimization & AI enhancement suite.")}
          </h1>
          <p className="hero-subtitle">
            {t(
              "hero.subtitle",
              "Switch effortlessly between AI photo restoration, background removal, format conversion, and compression in one unified workspace."
            )}
          </p>
        </div>

        {/* Unified Left-Rail Studio Workspace */}
        <StudioWorkspace />
      </section>

      {/* Bento Grid: All Tools Directory */}
      <BentoToolsGrid />

      {/* Why Choose SnapIMG */}
      <section className="section-container">
        <h2 className="section-title">{t("why.title", "Why Choose SnapIMG?")}</h2>
        <div className="feature-grid">
          {whyChooseItems.map((item, index) => {
            const FeatureIcon = item.icon;
            return (
              <div key={index} className="feature-item-card">
                <div className="feature-icon-box">
                  <FeatureIcon size={19} strokeWidth={1.9} />
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How to Use SnapIMG */}
      <section className="section-container">
        <h2 className="section-title">{t("howto.title", "How to Use SnapIMG Studio")}</h2>
        <div className="how-to-grid">
          {howToSteps.map((item) => {
            const StepIcon = item.icon;
            return (
              <div key={item.step} className="how-to-card">
                <div className="feature-icon-box how-to-icon-box">
                  <StepIcon size={20} strokeWidth={1.9} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Conversion & Compression Info */}
      <section className="section-container">
        <div className="info-cards-container">
          <div className="info-card">
            <h2>{t("info.1.title", "Convert Image Formats Seamlessly")}</h2>
            <p>
              {t(
                "info.1.desc",
                "Convert JPG to PNG, PNG to JPG, JPG to WebP, or PNG to WebP in just a few clicks. SnapIMG supports batch conversion, preserves transparency, and ensures color fidelity across all devices."
              )}
            </p>
          </div>
          <div className="info-card">
            <h2>{t("info.2.title", "Studio-Grade AI Photo Restoration")}</h2>
            <p>
              {t(
                "info.2.desc",
                "Transform blurry portraits into razor-sharp, natural-looking HD and 4K photographs. Our engine preserves facial identities and natural skin pores, avoiding the artificial waxy look common to other AI filters."
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="section-container faq-section-narrow">
        <h2 className="section-title">{t("faq.title", "Frequently Asked Questions")}</h2>
        <FaqAccordion items={faqs} defaultOpen={0} />
      </section>

      {/* End-to-End SEO Guide */}
      <HomeSeoGuide />

      {/* Blogs Section Before Footer */}
      <BlogsSection />
    </main>
  );
}
