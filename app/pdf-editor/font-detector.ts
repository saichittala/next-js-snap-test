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

export interface ParsedEmbeddedFontMeta {
  familyName?: string;
  subfamilyName?: string;
  fullName?: string;
  postScriptName?: string;
  isBold?: boolean;
  isItalic?: boolean;
}

/**
 * Parses OpenType/TrueType ('sfnt') OS/2, head, and name tables from PDF.js font bytes
 * to recover true family names and bold/italic flags when PDF /BaseFont names are obfuscated.
 */
export function parseEmbeddedFontMetadata(
  data?: Uint8Array | null
): ParsedEmbeddedFontMeta | null {
  if (!data || data.byteLength < 12) return null;
  try {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const sfntVersion = view.getUint32(0, false);
    if (
      sfntVersion !== 0x00010000 &&
      sfntVersion !== 0x4f54544f &&
      sfntVersion !== 0x74727565
    ) {
      return null;
    }

    const numTables = view.getUint16(4, false);
    if (12 + numTables * 16 > data.byteLength) return null;

    let os2Offset = 0;
    let os2Length = 0;
    let headOffset = 0;
    let headLength = 0;
    let nameOffset = 0;
    let nameLength = 0;

    for (let i = 0; i < numTables; i++) {
      const rec = 12 + i * 16;
      const tag = String.fromCharCode(
        data[rec],
        data[rec + 1],
        data[rec + 2],
        data[rec + 3]
      );
      const offset = view.getUint32(rec + 8, false);
      const length = view.getUint32(rec + 12, false);
      if (offset + length > data.byteLength) continue;
      if (tag === "OS/2") {
        os2Offset = offset;
        os2Length = length;
      } else if (tag === "head") {
        headOffset = offset;
        headLength = length;
      } else if (tag === "name") {
        nameOffset = offset;
        nameLength = length;
      }
    }

    const result: ParsedEmbeddedFontMeta = {};

    if (os2Offset > 0 && os2Length >= 6) {
      const weightClass = view.getUint16(os2Offset + 4, false);
      if (weightClass >= 600) result.isBold = true;
      if (os2Length >= 64) {
        const fsSelection = view.getUint16(os2Offset + 62, false);
        if (fsSelection & 0x20) result.isBold = true;
        if (fsSelection & 0x01) result.isItalic = true;
      }
    }

    if (headOffset > 0 && headLength >= 46) {
      const macStyle = view.getUint16(headOffset + 44, false);
      if (macStyle & 0x01) result.isBold = true;
      if (macStyle & 0x02) result.isItalic = true;
    }

    if (nameOffset > 0 && nameLength >= 6) {
      const count = view.getUint16(nameOffset + 2, false);
      const stringOffset = view.getUint16(nameOffset + 4, false);
      if (6 + count * 12 <= nameLength) {
        for (let i = 0; i < count; i++) {
          const rec = nameOffset + 6 + i * 12;
          const platformId = view.getUint16(rec, false);
          const nameId = view.getUint16(rec + 6, false);
          const strLen = view.getUint16(rec + 8, false);
          const strOff = view.getUint16(rec + 10, false);
          if (
            nameId !== 1 &&
            nameId !== 2 &&
            nameId !== 4 &&
            nameId !== 6 &&
            nameId !== 16
          ) {
            continue;
          }
          const absStart = nameOffset + stringOffset + strOff;
          if (absStart + strLen > nameOffset + nameLength || strLen === 0) continue;

          let decoded = "";
          if (platformId === 3 || platformId === 0) {
            for (let b = 0; b + 1 < strLen; b += 2) {
              decoded += String.fromCharCode(view.getUint16(absStart + b, false));
            }
          } else if (platformId === 1) {
            for (let b = 0; b < strLen; b++) {
              decoded += String.fromCharCode(data[absStart + b]);
            }
          }
          decoded = decoded.replace(/\0/g, "").trim();
          if (!decoded) continue;

          if (nameId === 16 || (nameId === 1 && !result.familyName)) {
            result.familyName = decoded;
          } else if (nameId === 2 && !result.subfamilyName) {
            result.subfamilyName = decoded;
          } else if (nameId === 4 && !result.fullName) {
            result.fullName = decoded;
          } else if (nameId === 6 && !result.postScriptName) {
            result.postScriptName = decoded;
          }
        }
      }
    }

    if (result.subfamilyName) {
      const subLower = result.subfamilyName.toLowerCase();
      if (/(bold|black|heavy|semibold|demi)/i.test(subLower)) result.isBold = true;
      if (/(italic|oblique|slant)/i.test(subLower)) result.isItalic = true;
    }

    return result;
  } catch {
    return null;
  }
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
    lower.includes("caladea") ||
    lower.includes("garamond") ||
    lower.includes("baskerville") ||
    lower.includes("bodoni") ||
    lower.includes("palatino") ||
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
    lower.includes("inconsolata") ||
    lower.includes("jetbrains") ||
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
  isMonospace?: boolean,
  loadedFontName?: string
): DetectedFontInfo {
  const clean = cleanFontName(rawFontName);
  const lower = clean.toLowerCase();
  const isSynthetic = !rawFontName || isSyntheticFontName(clean);
  const embeddedPrefix =
    loadedFontName && loadedFontName.trim() ? `'${loadedFontName.trim()}', ` : "";

  const isBold =
    Boolean(explicitBold) ||
    /(bold|black|heavy|semibold|demi|700|800|900)/i.test(lower) ||
    /(?:^|[-_,\s])(bd|b)(?:$|[-_,\s])/i.test(lower);

  const isItalic =
    Boolean(explicitItalic) ||
    /(italic|oblique|slant)/i.test(lower) ||
    /(?:^|[-_,\s])(it|obl|i)(?:$|[-_,\s])/i.test(lower);

  const styleSuffix = `${isBold ? " Bold" : ""}${isItalic ? " Italic" : ""}`;

  let family = "Helvetica";
  let source: FontSource = "standard";
  let displayName = `Helvetica${styleSuffix || " (Standard Sans)"}`;
  let cssFamily = `${embeddedPrefix}'Helvetica Neue', Helvetica, Arial, sans-serif`;

  // 1. Direct standard PDF & well-known font mappings (check named fonts before generic serif/mono flags)
  if (
    !isSynthetic &&
    (lower.includes("times") ||
      lower.includes("nimbusrom") ||
      lower.includes("liberationserif"))
  ) {
    family = "Times New Roman";
    source = "system";
    displayName = `Times New Roman${styleSuffix || " (Classic Serif)"}`;
    cssFamily = `${embeddedPrefix}'Times New Roman', Times, Georgia, serif`;
  } else if (
    !isSynthetic &&
    (lower.includes("courier") ||
      lower.includes("nimbusmono") ||
      lower.includes("liberationmono") ||
      lower.includes("dejavusansmono"))
  ) {
    family = "Courier New";
    source = "system";
    displayName = `Courier New${styleSuffix || " (Monospace)"}`;
    cssFamily = `${embeddedPrefix}'Courier New', Courier, monospace`;
  } else if (!isSynthetic && lower.includes("georgia")) {
    family = "Georgia";
    source = "system";
    displayName = `Georgia${styleSuffix || " (Editorial Serif)"}`;
    cssFamily = `${embeddedPrefix}Georgia, 'Times New Roman', serif`;
  } else if (!isSynthetic && (lower.includes("cambria") || lower.includes("caladea"))) {
    family = "Cambria";
    source = "system";
    displayName = `Cambria${styleSuffix || " (Office Serif)"}`;
    cssFamily = `${embeddedPrefix}Cambria, Georgia, serif`;
  } else if (!isSynthetic && (lower.includes("calibri") || lower.includes("carlito"))) {
    family = "Calibri";
    source = "system";
    displayName = `Calibri${styleSuffix || " (Office Sans)"}`;
    cssFamily = `${embeddedPrefix}Calibri, Candara, 'Segoe UI', Arial, sans-serif`;
  } else if (!isSynthetic && (lower.includes("arial") || lower.includes("liberationsans"))) {
    family = "Arial";
    source = "system";
    displayName = `Arial${styleSuffix || " (Standard Sans)"}`;
    cssFamily = `${embeddedPrefix}Arial, Helvetica, sans-serif`;
  } else if (
    !isSynthetic &&
    (lower.includes("helvetica") || lower.includes("nimbussan"))
  ) {
    family = "Helvetica";
    source = "system";
    displayName = `Helvetica${styleSuffix || " (Clean Sans)"}`;
    cssFamily = `${embeddedPrefix}'Helvetica Neue', Helvetica, Arial, sans-serif`;
  } else if (!isSynthetic) {
    // 2. Check against Google Fonts catalog (prefer longer / more specific names first)
    const lowerNorm = lower.replace(/[\s\-_]/g, "");
    const matchedGoogleFont = [...GOOGLE_FONTS_LIST]
      .sort((a, b) => b.length - a.length)
      .find((gf) => {
        const gfNorm = gf.toLowerCase().replace(/\s+/g, "");
        return lowerNorm.includes(gfNorm) || lower.includes(gf.toLowerCase());
      });

    if (matchedGoogleFont) {
      family = matchedGoogleFont;
      source = "google";
      displayName = `${matchedGoogleFont}${styleSuffix || " (Google Font)"}`;
      cssFamily = `${embeddedPrefix}'${matchedGoogleFont}', -apple-system, BlinkMacSystemFont, sans-serif`;
      loadGoogleFont(matchedGoogleFont);
    } else {
      // 3. Check against System fonts catalog
      const matchedSystemFont = [...SYSTEM_FONTS_LIST]
        .sort((a, b) => b.length - a.length)
        .find((sf) => {
          const sfNorm = sf.toLowerCase().replace(/\s+/g, "");
          return lowerNorm.includes(sfNorm) || lower.includes(sf.toLowerCase());
        });

      if (matchedSystemFont) {
        family = matchedSystemFont;
        source = "system";
        displayName = `${matchedSystemFont}${styleSuffix || " (System Font)"}`;
        cssFamily = `${embeddedPrefix}'${matchedSystemFont}', -apple-system, Arial, sans-serif`;
      } else if (
        lower === "serif" ||
        lower.startsWith("serif") ||
        lower.includes("roman") ||
        isSerif
      ) {
        family = "Times New Roman";
        source = "standard";
        displayName = `Times New Roman${styleSuffix || " (Classic Serif)"}`;
        cssFamily = `${embeddedPrefix}'Times New Roman', Times, Georgia, serif`;
      } else if (lower === "monospace" || lower.includes("mono") || isMonospace) {
        family = "Courier New";
        source = "standard";
        displayName = `Courier New${styleSuffix || " (Monospace)"}`;
        cssFamily = `${embeddedPrefix}'Courier New', Courier, monospace`;
      } else if (lower.includes("dejavu")) {
        family = "Verdana";
        source = "system";
        displayName = `${clean}${styleSuffix || " (Embedded Sans)"}`;
        cssFamily = `${embeddedPrefix}'DejaVu Sans', Verdana, Arial, sans-serif`;
      } else {
        family = "Helvetica";
        source = "standard";
        displayName = `${clean && lower !== "sans-serif" ? clean : "Helvetica"}${styleSuffix || " (Standard Sans)"}`;
        cssFamily = `${embeddedPrefix}'Helvetica Neue', Helvetica, Arial, sans-serif`;
      }
    }
  } else {
    // Synthetic or missing font name: prefer embedded PDF @font-face first, then PDF classification
    if (isSerif) {
      family = "Times New Roman";
      source = "standard";
      displayName = `Times New Roman${styleSuffix || " (Classic Serif)"}`;
      cssFamily = `${embeddedPrefix}'Times New Roman', Times, Georgia, serif`;
    } else if (isMonospace) {
      family = "Courier New";
      source = "standard";
      displayName = `Courier New${styleSuffix || " (Monospace)"}`;
      cssFamily = `${embeddedPrefix}'Courier New', Courier, monospace`;
    } else {
      family = "Helvetica";
      source = "standard";
      displayName = `Helvetica${styleSuffix || " (Standard Sans)"}`;
      cssFamily = `${embeddedPrefix}'Helvetica Neue', Helvetica, Arial, sans-serif`;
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
