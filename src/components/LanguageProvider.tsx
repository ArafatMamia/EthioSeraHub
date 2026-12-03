"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dictionaries, isLocale, type Dict, type Locale } from "@/lib/i18n";
import { storageKeys } from "@/lib/site-config";

type Value = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dict;
};

const LanguageContext = createContext<Value | null>(null);

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useI18n must be used inside <LanguageProvider>");
  return context;
}

function apply(locale: Locale) {
  document.documentElement.lang = locale;
  try {
    window.localStorage.setItem(storageKeys.locale, locale);
  } catch {
    /* storage disabled */
  }
}

export default function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    apply(next);
  }, []);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(storageKeys.locale);
    } catch {
      /* private mode */
    }

    if (isLocale(stored)) {
      setLocaleState(stored);
      document.documentElement.lang = stored;
      return;
    }

    const browser = navigator.language?.toLowerCase() ?? "";
    if (browser.startsWith("am") || browser.startsWith("om")) {
      setLocale(browser.startsWith("am") ? "am" : "om");
    }
  }, [setLocale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: dictionaries[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}