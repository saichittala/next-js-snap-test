import { StandardFonts, rgb } from "pdf-lib";
import type { RGB } from "pdf-lib";

export type FontSource = "google" | "system" | "standard";

export interface DetectedFontInfo {
  rawName: string;
  family: string;
  displayName: string;
  source: FontSource;
  cssFamily: string;
  isBold: boolean;
  isItalic: boolean;
  pdfLibFont: StandardFonts;
}

export interface FontOption {
  value: string;
  label: string;
  group: "Google Fonts" | "System & Default Fonts";
  source: FontSource;
  cssFamily: string;
  pdfLibFont: StandardFonts;
  pdfLibBoldFont: StandardFonts;
}

/**
 * Top Google Fonts catalog for documents, resumes, and modern UI
 */
export const GOOGLE_FONTS_LIST = [
  "Inter",
  "Roboto",
  "Poppins",
  "Montserrat",
  "Open Sans",
  "Lato",
  "Plus Jakarta Sans",
  "DM Sans",
  "Work Sans",
  "Playfair Display",
  "Merriweather",
  "Lora",
  "Raleway",
  "Nunito",
  "Oswald",
  "Space Grotesk",
  "Rubik",
  "PT Serif",
  "PT Sans",
  "Fira Sans",
  "Ubuntu",
  "Source Sans 3",
  "Source Serif 4",
  "Bitter",
  "Cinzel",
  "Quicksand",
  "Manrope",
  "Caveat",
  "Dancing Script",
  "Cormorant Garamond",
  "EB Garamond",
  "Outfit",
  "Syne",
  "Cabinet Grotesk",
  "Archivo",
  "Epilogue",
  "Urbanist",
  "Jost",
  "Figtree",
  "Geist",
  "Instrument Sans",
  "Bricolage Grotesque",
  "Barlow",
  "Karla",
  "Mulish",
  "Arimo",
  "Noto Sans",
  "Noto Serif",
  "Libre Baskerville",
  "Libre Bodoni",
  "Bebas Neue",
  "Anton",
  "Inconsolata",
  "Space Mono",
  "JetBrains Mono",
  "Fira Code",
];

/**
 * Popular System & Desktop fonts
 */
export const SYSTEM_FONTS_LIST = [
  "Helvetica",
  "Arial",
  "Calibri",
  "Segoe UI",
  "Times New Roman",
  "Georgia",
  "Cambria",
  "Courier New",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Garamond",
];

export const AVAILABLE_FONTS: FontOption[] = [
  // Google Fonts
  {
    value: "Manrope",
    label: "Manrope (SnapImg Standard)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Inter",
    label: "Inter (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Roboto",
    label: "Roboto (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Roboto', 'Helvetica Neue', Arial, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Poppins",
    label: "Poppins (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Poppins', -apple-system, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Montserrat",
    label: "Montserrat (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Montserrat', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Open Sans",
    label: "Open Sans (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Open Sans', -apple-system, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Lato",
    label: "Lato (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Lato', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Plus Jakarta Sans",
    label: "Plus Jakarta Sans (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Plus Jakarta Sans', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "DM Sans",
    label: "DM Sans (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'DM Sans', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Playfair Display",
    label: "Playfair Display (Google Serif)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Playfair Display', Georgia, serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Merriweather",
    label: "Merriweather (Google Serif)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Merriweather', 'Times New Roman', serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Lora",
    label: "Lora (Google Serif)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Lora', Georgia, serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Work Sans",
    label: "Work Sans (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Work Sans', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Raleway",
    label: "Raleway (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Raleway', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Space Grotesk",
    label: "Space Grotesk (Google Font)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Space Grotesk', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Outfit",
    label: "Outfit (Google Sans)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Outfit', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Manrope",
    label: "Manrope (Modern UI)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Manrope', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Urbanist",
    label: "Urbanist (Geometric Sans)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Urbanist', sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Libre Baskerville",
    label: "Libre Baskerville (Editorial Serif)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Libre Baskerville', Georgia, serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Cinzel",
    label: "Cinzel (Classic Serif)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Cinzel', 'Times New Roman', serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Fira Code",
    label: "Fira Code (Developer Mono)",
    group: "Google Fonts",
    source: "google",
    cssFamily: "'Fira Code', 'Courier New', monospace",
    pdfLibFont: StandardFonts.Courier,
    pdfLibBoldFont: StandardFonts.CourierBold,
  },

  // System & Default Fonts
  {
    value: "Helvetica",
    label: "Helvetica (Clean Sans)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Arial",
    label: "Arial (Standard Sans)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "Arial, Helvetica, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Calibri",
    label: "Calibri (Office Sans)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "Calibri, Candara, Segoe, 'Segoe UI', Optima, Arial, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Segoe UI",
    label: "Segoe UI (Windows)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "'Segoe UI', -apple-system, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
  {
    value: "Times New Roman",
    label: "Times New Roman (Classic Serif)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "'Times New Roman', Times, Georgia, serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Georgia",
    label: "Georgia (Editorial Serif)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "Georgia, 'Times New Roman', serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Cambria",
    label: "Cambria (Office Serif)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "Cambria, Georgia, serif",
    pdfLibFont: StandardFonts.TimesRoman,
    pdfLibBoldFont: StandardFonts.TimesRomanBold,
  },
  {
    value: "Courier New",
    label: "Courier New (Monospace)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "'Courier New', Courier, monospace",
    pdfLibFont: StandardFonts.Courier,
    pdfLibBoldFont: StandardFonts.CourierBold,
  },
  {
    value: "Verdana",
    label: "Verdana (Legible Sans)",
    group: "System & Default Fonts",
    source: "system",
    cssFamily: "Verdana, Geneva, sans-serif",
    pdfLibFont: StandardFonts.Helvetica,
    pdfLibBoldFont: StandardFonts.HelveticaBold,
  },
];

/**
 * Dynamically loads a Google Font into document.head and returns a Promise when loaded
 */
export function loadGoogleFont(fontFamily: string): Promise<boolean> {
  if (typeof document === "undefined") return Promise.resolve(false);
  const cleanFamily = fontFamily.trim();
  const fontId = `google-font-${cleanFamily.replace(/\s+/g, "-").toLowerCase()}`;

  if (document.getElementById(fontId)) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const link = document.createElement("link");
    link.id = fontId;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
      cleanFamily
    )}:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,700&display=swap`;

    link.onload = () => {
      if (document.fonts) {
        document.fonts.load(`16px "${cleanFamily}"`).then(() => resolve(true)).catch(() => resolve(true));
      } else {
        resolve(true);
      }
    };

    link.onerror = () => {
      resolve(false);
    };

    document.head.appendChild(link);
  });
}

/**
 * Checks whether a font identifier is a synthetic internal ID generated by PDF.js or cairo
 */
export function isSyntheticFontName(name: string): boolean {
  if (!name) return true;
  const n = name.trim();
  return (
    /^g_d\d+_f\d+$/i.test(n) ||
    /g_d\d+/i.test(n) ||
    /^f\d+$/i.test(n) ||
    /^tt\d+$/i.test(n) ||
    /^c\d+_\d+$/i.test(n) ||
    /^cidfont/i.test(n) ||
    /^embedded/i.test(n) ||
    /[a-z]{6}\+g_d/i.test(n) ||
    /^subset/i.test(n) ||
    /^font\d+$/i.test(n) ||
    /^t\d+$/i.test(n)
  );
}

/**
 * Cleans PDF-internal font tags (e.g. "ABCDEF+Poppins-SemiBold" -> "Poppins-SemiBold")
 */
export function cleanFontName(rawName: string): string {
  if (!rawName) return "Helvetica";
  let clean = rawName.replace(/^.*?\+/, ""); // remove subset tag like ABCDEF+
  clean = clean.replace(/^\//, ""); // remove leading slash
  return clean.trim();
}

/**
 * Maps font family to StandardFonts for PDF export
 */
export function getPdfLibFont(
  family: string,
  isBold: boolean,
  isItalic: boolean
): StandardFonts {
  const lower = family.toLowerCase();
  if (
    lower.includes("times") ||
    lower.includes("roman") ||
    lower.includes("georgia") ||
    lower.includes("cambria") ||
    lower.includes("playfair") ||
    lower.includes("merriweather") ||
    lower.includes("lora") ||
    lower.includes("pt serif") ||
    lower.includes("source serif") ||
    lower.includes("bitter") ||
    lower.includes("cinzel") ||
    lower.includes("serif")
  ) {
    if (isBold && isItalic) return StandardFonts.TimesRomanBoldItalic;
    if (isBold) return StandardFonts.TimesRomanBold;
    if (isItalic) return StandardFonts.TimesRomanItalic;
    return StandardFonts.TimesRoman;
  }

  if (
    lower.includes("courier") ||
    lower.includes("mono") ||
    lower.includes("consolas") ||
    lower.includes("fira code") ||
    lower.includes("typewriter")
  ) {
    if (isBold && isItalic) return StandardFonts.CourierBoldOblique;
    if (isBold) return StandardFonts.CourierBold;
    if (isItalic) return StandardFonts.CourierOblique;
    return StandardFonts.Courier;
  }

  // Sans-Serif defaults (Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Arial, Helvetica)
  if (isBold && isItalic) return StandardFonts.HelveticaBoldOblique;
  if (isBold) return StandardFonts.HelveticaBold;
  if (isItalic) return StandardFonts.HelveticaOblique;
  return StandardFonts.Helvetica;
}

/**
 * Converts a hex or rgb string to a pdf-lib RGB color object
 */
export function hexToPdfRgb(hex: string): RGB {
  if (!hex || hex === "transparent") return rgb(0.1, 0.1, 0.12);
  let c = hex.replace("#", "").trim();
  if (c.length === 3) {
    c = c
      .split("")
      .map((x) => x + x)
      .join("");
  }
  const num = parseInt(c, 16);
  if (isNaN(num)) return rgb(0.1, 0.1, 0.12);
  return rgb(
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255
  );
}

/**
 * Analyzes any font name and descriptor extracted from a PDF.
 * Detects whether it is a Google Font, System Font, or Standard Font.
 * Automatically initiates dynamic loading for Google Fonts.
 */
export function detectFontProperties(
  rawFontName: string,
  explicitBold?: boolean,
  explicitItalic?: boolean,
  isSerif?: boolean,
  isMonospace?: boolean
): DetectedFontInfo {
  const clean = cleanFontName(rawFontName);
  const lower = clean.toLowerCase();

  const isBold =
    explicitBold ??
    (lower.includes("bold") ||
      lower.includes("-b") ||
      lower.includes("black") ||
      lower.includes("heavy") ||
      lower.includes("semibold") ||
      lower.includes("demi") ||
      lower.includes("medium") ||
      lower.includes("700") ||
      lower.includes("800") ||
      lower.includes("900"));

  const isItalic =
    explicitItalic ??
    (lower.includes("italic") ||
      lower.includes("oblique") ||
      lower.includes("-i") ||
      lower.includes("slant"));

  let family = "Manrope";
  let source: FontSource = "google";
  let displayName = "Manrope (SnapImg Standard)";
  let cssFamily = "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif";

  // 1. Direct standard PDF & generic font mappings
  if (
    lower.includes("times") ||
    lower.includes("roman") ||
    lower === "serif" ||
    lower.startsWith("serif") ||
    isSerif
  ) {
    family = "Times New Roman";
    source = "system";
    displayName = isBold ? "Times New Roman Bold" : "Times New Roman (Classic Serif)";
    cssFamily = "'Times New Roman', Times, Georgia, serif";
  } else if (
    lower.includes("courier") ||
    lower.includes("monospace") ||
    lower.includes("mono") ||
    isMonospace
  ) {
    family = "Courier New";
    source = "system";
    displayName = isBold ? "Courier New Bold" : "Courier New (Monospace)";
    cssFamily = "'Courier New', Courier, monospace";
  } else if (lower.includes("georgia")) {
    family = "Georgia";
    source = "system";
    displayName = isBold ? "Georgia Bold" : "Georgia (Editorial Serif)";
    cssFamily = "Georgia, 'Times New Roman', serif";
  } else if (lower.includes("cambria")) {
    family = "Cambria";
    source = "system";
    displayName = isBold ? "Cambria Bold" : "Cambria (Office Serif)";
    cssFamily = "Cambria, Georgia, serif";
  } else if (lower.includes("calibri")) {
    family = "Calibri";
    source = "system";
    displayName = isBold ? "Calibri Bold" : "Calibri (Office Sans)";
    cssFamily = "Calibri, Candara, 'Segoe UI', Arial, sans-serif";
  } else if (lower.includes("arial")) {
    family = "Arial";
    source = "system";
    displayName = isBold ? "Arial Bold" : "Arial (Standard Sans)";
    cssFamily = "Arial, Helvetica, sans-serif";
  } else if (
    lower.includes("helvetica") ||
    lower === "sans-serif" ||
    lower.startsWith("sans-serif")
  ) {
    family = "Helvetica";
    source = "system";
    displayName = isBold ? "Helvetica Bold" : "Helvetica (Clean Sans)";
    cssFamily = "'Helvetica Neue', Helvetica, Arial, sans-serif";
  } else {
    // Check against Google Fonts catalog
    const matchedGoogleFont = GOOGLE_FONTS_LIST.find((gf) => {
      const gfNorm = gf.toLowerCase().replace(/\s+/g, "");
      const lowerNorm = lower.replace(/[\s\-_]/g, "");
      return lowerNorm.includes(gfNorm) || lower.includes(gf.toLowerCase());
    });

    if (matchedGoogleFont) {
      family = matchedGoogleFont;
      source = "google";
      displayName = `${matchedGoogleFont} (Google Font)`;
      cssFamily = `'${matchedGoogleFont}', -apple-system, BlinkMacSystemFont, sans-serif`;
      loadGoogleFont(matchedGoogleFont);
    } else {
      // Check against System fonts catalog
      const matchedSystemFont = SYSTEM_FONTS_LIST.find((sf) => {
        const sfNorm = sf.toLowerCase().replace(/\s+/g, "");
        const lowerNorm = lower.replace(/[\s\-_]/g, "");
        return lowerNorm.includes(sfNorm) || lower.includes(sf.toLowerCase());
      });

      if (matchedSystemFont) {
        family = matchedSystemFont;
        source = "system";
        displayName = `${matchedSystemFont} (System Font)`;
        cssFamily = `'${matchedSystemFont}', -apple-system, Arial, sans-serif`;
      } else {
        family = isSerif ? "Times New Roman" : isMonospace ? "Courier New" : "Manrope";
        source = isSerif || isMonospace ? "system" : "google";
        displayName = isSerif
          ? "Times New Roman (Classic Serif)"
          : isMonospace
            ? "Courier New (Monospace)"
            : "Manrope (SnapImg Standard)";
        cssFamily = isSerif
          ? "'Times New Roman', Times, Georgia, serif"
          : isMonospace
            ? "'Courier New', Courier, monospace"
            : "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif";
      }
    }
  }

  const pdfLibFont = getPdfLibFont(family, isBold, isItalic);

  return {
    rawName: rawFontName,
    family,
    displayName,
    source,
    cssFamily,
    isBold,
    isItalic,
    pdfLibFont,
  };
}
