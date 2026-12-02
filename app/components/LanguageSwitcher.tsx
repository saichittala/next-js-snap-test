"use client";

import { Globe } from "lucide-react";
import { DropdownMenu } from "@/components/arc/dropdown-menu/dropdown-menu";
import { SUPPORTED_LANGUAGES, useLanguage } from "@/lib/i18n";

export default function LanguageSwitcher() {
  const { language, currentOption, setLanguage, t } = useLanguage();

  return (
    <DropdownMenu
      align="end"
      icon={<Globe size={15} strokeWidth={1.9} />}
      label={currentOption.shortCode}
      ariaLabel={`${t("lang.label", "Language")}: ${currentOption.nativeName}`}
      items={SUPPORTED_LANGUAGES.map((lang) => ({
        label: lang.nativeName === lang.name ? lang.nativeName : `${lang.nativeName} — ${lang.name}`,
        selected: lang.code === language,
        onSelect: () => setLanguage(lang.code),
      }))}
    />
  );
}
