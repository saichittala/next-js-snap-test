import { StandardFonts } from "pdf-lib";

export interface DetectedFontInfo {
  rawName: string;
  family: string;
  cssFamily: string;
  isBold: boolean;
  isItalic: boolean;
  pdfLibFont: StandardFonts;
}

/**
 * Cleans PDF-internal font tags (e.g. "ABCDEF+Helvetica-Bold" -> "Helvetica-Bold")
 */
export function cleanFontName(rawName: string): string {
  if (!rawName) return "Helvetica";
  let clean = rawName.replace(/^.*?\+/, ""); // remove subset tag like ABCDEF+
  clean = clean.replace(/^\//, ""); // remove leading slash
  return clean;
}

/**
 * Intelligently analyzes any font name extracted from a PDF
 * and determines its exact typography properties, CSS font-family, and matching PDF font.
 * Accepts optional explicitBold and explicitItalic flags from PDF.js font descriptor.
 */
export function detectFontProperties(
  rawFontName: string,
  explicitBold?: boolean,
  explicitItalic?: boolean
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
      lower.includes("demi"));

  const isItalic =
    explicitItalic ??
    (lower.includes("italic") ||
      lower.includes("oblique") ||
      lower.includes("-i") ||
      lower.includes("slant"));

  let family = "Helvetica";
  let cssFamily = "Helvetica, Arial, -apple-system, BlinkMacSystemFont, sans-serif";
  let pdfLibFont = StandardFonts.Helvetica;

  if (
    lower.includes("times") ||
    lower.includes("roman") ||
    lower.includes("georgia") ||
    lower.includes("cambria") ||
    lower.includes("garamond") ||
    (lower.includes("serif") && !lower.includes("sans"))
  ) {
    family = "Times New Roman";
    cssFamily = "'Times New Roman', Times, Georgia, serif";
    if (isBold && isItalic) {
      pdfLibFont = StandardFonts.TimesRomanBoldItalic;
    } else if (isBold) {
      pdfLibFont = StandardFonts.TimesRomanBold;
    } else if (isItalic) {
      pdfLibFont = StandardFonts.TimesRomanItalic;
    } else {
      pdfLibFont = StandardFonts.TimesRoman;
    }
  } else if (
    lower.includes("courier") ||
    lower.includes("mono") ||
    lower.includes("consolas") ||
    lower.includes("menlo") ||
    lower.includes("typewriter")
  ) {
    family = "Courier New";
    cssFamily = "'Courier New', Courier, monospace";
    if (isBold && isItalic) {
      pdfLibFont = StandardFonts.CourierBoldOblique;
    } else if (isBold) {
      pdfLibFont = StandardFonts.CourierBold;
    } else if (isItalic) {
      pdfLibFont = StandardFonts.CourierOblique;
    } else {
      pdfLibFont = StandardFonts.Courier;
    }
  } else if (lower.includes("arial")) {
    family = "Arial";
    cssFamily = "Arial, Helvetica, sans-serif";
    pdfLibFont = isBold
      ? isItalic
        ? StandardFonts.HelveticaBoldOblique
        : StandardFonts.HelveticaBold
      : isItalic
      ? StandardFonts.HelveticaOblique
      : StandardFonts.Helvetica;
  } else if (lower.includes("roboto")) {
    family = "Roboto";
    cssFamily = "Roboto, 'Helvetica Neue', Arial, sans-serif";
    pdfLibFont = isBold ? StandardFonts.HelveticaBold : StandardFonts.Helvetica;
  } else if (lower.includes("calibri") || lower.includes("inter") || lower.includes("segoe")) {
    family = "Inter";
    cssFamily = "Inter, Calibri, -apple-system, sans-serif";
    pdfLibFont = isBold ? StandardFonts.HelveticaBold : StandardFonts.Helvetica;
  } else {
    // Default Clean Sans-Serif
    family = clean.replace(/-(Bold|Italic|Regular|Roman|BoldItalic|Oblique).*$/i, "") || "Helvetica";
    if (isBold && isItalic) {
      pdfLibFont = StandardFonts.HelveticaBoldOblique;
    } else if (isBold) {
      pdfLibFont = StandardFonts.HelveticaBold;
    } else if (isItalic) {
      pdfLibFont = StandardFonts.HelveticaOblique;
    } else {
      pdfLibFont = StandardFonts.Helvetica;
    }
  }

  return {
    rawName: rawFontName,
    family,
    cssFamily,
    isBold,
    isItalic,
    pdfLibFont,
  };
}
