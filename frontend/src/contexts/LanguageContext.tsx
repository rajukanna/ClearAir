import React, { createContext, useContext, useState } from "react";
import { LANGUAGE_META, UI_TRANSLATIONS, UiStrings } from "@/locales/translations";
import { SupportedLanguageCode } from "@/types";

interface LanguageContextValue {
  language: SupportedLanguageCode;
  setLanguage: (lang: SupportedLanguageCode) => void;
  t: UiStrings;
  languages: typeof LANGUAGE_META;
}

const STORAGE_KEY = "clearair_language";

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguageCode | null;
    return saved && saved in UI_TRANSLATIONS ? saved : "en";
  });

  const setLanguage = (lang: SupportedLanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: UI_TRANSLATIONS[language] ?? UI_TRANSLATIONS.en,
        languages: LANGUAGE_META,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
