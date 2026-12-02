"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { TRANSLATIONS, type LanguageCode } from "./translations";

export type { LanguageCode };

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  shortCode: string;
  dir: "ltr" | "rtl";
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English", shortCode: "EN", dir: "ltr" },
  { code: "es", name: "Spanish", nativeName: "Español", shortCode: "ES", dir: "ltr" },
  { code: "fr", name: "French", nativeName: "Français", shortCode: "FR", dir: "ltr" },
  { code: "de", name: "German", nativeName: "Deutsch", shortCode: "DE", dir: "ltr" },
  { code: "pt", name: "Portuguese", nativeName: "Português", shortCode: "PT", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", shortCode: "HI", dir: "ltr" },
  { code: "zh", name: "Chinese", nativeName: "中文", shortCode: "ZH", dir: "ltr" },
  { code: "ja", name: "Japanese", nativeName: "日本語", shortCode: "JA", dir: "ltr" },
  { code: "ko", name: "Korean", nativeName: "한국어", shortCode: "KO", dir: "ltr" },
  { code: "ar", name: "Arabic", nativeName: "العربية", shortCode: "AR", dir: "rtl" },
  { code: "it", name: "Italian", nativeName: "Italiano", shortCode: "IT", dir: "ltr" },
  { code: "ru", name: "Russian", nativeName: "Русский", shortCode: "RU", dir: "ltr" },
];

interface LanguageContextValue {
  language: LanguageCode;
  currentOption: LanguageOption;
  setLanguage: (code: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  currentOption: SUPPORTED_LANGUAGES[0],
  setLanguage: () => {},
  t: (key, fallback) => TRANSLATIONS.en[key] ?? fallback ?? key,
});

const STORAGE_KEY = "snapimg-lang";

const COUNTRY_TO_LANGUAGE: Record<string, LanguageCode> = {
  // Spanish
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es",
  EC: "es", GT: "es", CU: "es", BO: "es", DO: "es", HN: "es", PY: "es",
  SV: "es", NI: "es", CR: "es", PA: "es", UY: "es", PR: "es",
  // French
  FR: "fr", MC: "fr", SN: "fr", CI: "fr", ML: "fr", BF: "fr", NE: "fr",
  TD: "fr", GN: "fr", RW: "fr", BI: "fr", BJ: "fr", TG: "fr", CF: "fr",
  CG: "fr", GA: "fr", DJ: "fr", KM: "fr", MG: "fr", HT: "fr",
  // German
  DE: "de", AT: "de", LI: "de",
  // Portuguese
  PT: "pt", BR: "pt", AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", TL: "pt",
  // Hindi
  IN: "hi",
  // Chinese
  CN: "zh", TW: "zh", HK: "zh", MO: "zh",
  // Japanese
  JP: "ja",
  // Korean
  KR: "ko",
  // Arabic
  SA: "ar", AE: "ar", EG: "ar", IQ: "ar", JO: "ar", KW: "ar", LB: "ar",
  LY: "ar", MA: "ar", OM: "ar", QA: "ar", SD: "ar", SY: "ar", TN: "ar",
  YE: "ar", BH: "ar", DZ: "ar", MR: "ar", PS: "ar", SO: "ar",
  // Italian
  IT: "it", SM: "it", VA: "it",
  // Russian
  RU: "ru", BY: "ru", KZ: "ru", KG: "ru",
};

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  "Europe/Madrid": "ES", "Atlantic/Canary": "ES",
  "America/Mexico_City": "MX", "America/Cancun": "MX", "America/Monterrey": "MX", "America/Tijuana": "MX",
  "America/Argentina/Buenos_Aires": "AR", "America/Buenos_Aires": "AR",
  "America/Bogota": "CO", "America/Santiago": "CL", "America/Lima": "PE",
  "America/Caracas": "VE", "America/Guayaquil": "EC", "America/Guatemala": "GT",
  "America/Havana": "CU", "America/La_Paz": "BO", "America/Santo_Domingo": "DO",
  "America/Tegucigalpa": "HN", "America/Asuncion": "PY", "America/El_Salvador": "SV",
  "America/Managua": "NI", "America/Costa_Rica": "CR", "America/Panama": "PA",
  "America/Montevideo": "UY", "America/Puerto_Rico": "PR",
  "Europe/Paris": "FR", "Europe/Monaco": "MC",
  "Europe/Berlin": "DE", "Europe/Vienna": "AT", "Europe/Vaduz": "LI",
  "Europe/Lisbon": "PT", "Atlantic/Madeira": "PT", "Atlantic/Azores": "PT",
  "America/Sao_Paulo": "BR", "America/Fortaleza": "BR", "America/Recife": "BR",
  "America/Manaus": "BR", "America/Belem": "BR", "America/Bahia": "BR",
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
  "Asia/Shanghai": "CN", "Asia/Chongqing": "CN", "Asia/Urumqi": "CN",
  "Asia/Taipei": "TW", "Asia/Hong_Kong": "HK", "Asia/Macau": "MO",
  "Asia/Tokyo": "JP", "Asia/Seoul": "KR",
  "Asia/Riyadh": "SA", "Asia/Dubai": "AE", "Africa/Cairo": "EG",
  "Asia/Baghdad": "IQ", "Asia/Amman": "JO", "Asia/Kuwait": "KW",
  "Asia/Beirut": "LB", "Africa/Tripoli": "LY", "Africa/Casablanca": "MA",
  "Asia/Muscat": "OM", "Asia/Qatar": "QA", "Africa/Khartoum": "SD",
  "Asia/Damascus": "SY", "Africa/Tunis": "TN", "Asia/Aden": "YE",
  "Asia/Bahrain": "BH", "Africa/Algiers": "DZ",
  "Europe/Rome": "IT", "Europe/San_Marino": "SM", "Europe/Vatican": "VA",
  "Europe/Moscow": "RU", "Europe/Samara": "RU", "Asia/Yekaterinburg": "RU",
  "Asia/Novosibirsk": "RU", "Asia/Vladivostok": "RU", "Europe/Minsk": "BY",
  "Asia/Almaty": "KZ", "Asia/Bishkek": "KG",
};

function detectLanguageByCountry(): LanguageCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      return COUNTRY_TO_LANGUAGE[TIMEZONE_TO_COUNTRY[tz]] ?? "en";
    }

    const locale = navigator.language || "";
    const parts = locale.split("-");
    const region = parts[1]?.toUpperCase();
    if (region && COUNTRY_TO_LANGUAGE[region]) {
      return COUNTRY_TO_LANGUAGE[region];
    }

    const primary = parts[0]?.toLowerCase() as LanguageCode;
    if (primary && SUPPORTED_LANGUAGES.some((l) => l.code === primary)) {
      return primary;
    }
  } catch {
    // Fallback to English
  }
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const urlLang = new URLSearchParams(window.location.search).get("lang") as LanguageCode | null;
        if (urlLang && SUPPORTED_LANGUAGES.some((l) => l.code === urlLang)) {
          setLanguageState(urlLang);
          return;
        }
        const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
        if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
          setLanguageState(saved);
          return;
        }
        setLanguageState(detectLanguageByCountry());
      } catch {
        // Ignore storage access errors in restricted contexts
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const opt = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
    document.documentElement.lang = opt.code;
    document.documentElement.dir = opt.dir;
  }, [language]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key;
    },
    [language]
  );

  const currentOption =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider value={{ language, currentOption, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
