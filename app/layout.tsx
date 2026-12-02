import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import Script from "next/script";
import LayoutWrapper from "./components/LayoutWrapper";
import "@/components/arc/foundation.css";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://snapimg.site"),
  title: "SnapIMG - Free Online Image Compression & Conversion",
  description: "Compress images and convert JPG, PNG, WebP files easily. No downloads, no quality loss!",
  alternates: {
    canonical: "https://snapimg.site",
    languages: {
      "x-default": "https://snapimg.site",
      en: "https://snapimg.site",
      es: "https://snapimg.site?lang=es",
      fr: "https://snapimg.site?lang=fr",
      de: "https://snapimg.site?lang=de",
      pt: "https://snapimg.site?lang=pt",
      hi: "https://snapimg.site?lang=hi",
      zh: "https://snapimg.site?lang=zh",
      ja: "https://snapimg.site?lang=ja",
      ko: "https://snapimg.site?lang=ko",
      ar: "https://snapimg.site?lang=ar",
      it: "https://snapimg.site?lang=it",
      ru: "https://snapimg.site?lang=ru",
    },
  },
  icons: {
    icon: "/img/fav.png",
  },
  openGraph: {
    title: "SnapIMG - Free Online Image Compression & Conversion",
    description: "Compress images and convert JPG, PNG, WebP files easily. No downloads, no quality loss!",
    url: "https://snapimg.site",
    siteName: "SnapIMG",
    locale: "en_US",
    alternateLocale: [
      "es_ES",
      "fr_FR",
      "de_DE",
      "pt_BR",
      "hi_IN",
      "zh_CN",
      "ja_JP",
      "ko_KR",
      "ar_SA",
      "it_IT",
      "ru_RU",
    ],
    images: [
      {
        url: "/img/fav.png",
        width: 512,
        height: 512,
        alt: "SnapIMG - Free Online Image Compression & Conversion",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SnapIMG - Free Online Image Compression & Conversion",
    description: "Compress images and convert JPG, PNG, WebP files easily. No downloads, no quality loss!",
    images: ["/img/fav.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={manrope.variable} suppressHydrationWarning>
      <head>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8420729734991072"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body className={`${manrope.className} ${manrope.variable} global-container`}>
        <LayoutWrapper>{children}</LayoutWrapper>
      </body>
    </html>
  );
}
