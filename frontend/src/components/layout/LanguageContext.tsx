"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { usePathname, useRouter, type Locale } from "@/i18n/routing";

type Language = "en" | "fa";

const Context = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // زبان فعلی را مستقیماً از URL و next-intl می‌خواند
  const currentLocale = useLocale() as Language;
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.dir = currentLocale === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = currentLocale;
  }, [currentLocale]);

  const changeLanguage = (newLang: Language) => {
    if (newLang === currentLocale) return;
    // تغییر مسیر واقعی در Next.js (مثلاً از /fa به /en)
    router.replace(pathname, { locale: newLang as Locale });
  };

  return (
    <Context.Provider
      value={{
        language: currentLocale,
        setLanguage: changeLanguage,
        toggleLanguage: () =>
          changeLanguage(currentLocale === "en" ? "fa" : "en"),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useLanguage() {
  const value = useContext(Context);
  if (!value) throw new Error("LanguageProvider is required");
  return value;
}