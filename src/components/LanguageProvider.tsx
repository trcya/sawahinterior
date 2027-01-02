"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "id" | "ru";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  formatPrice: (idrAmount: number) => string;
}

const formatIDR = (idrAmount: number) =>
  "Rp" + Math.round(idrAmount).toLocaleString("id-ID");

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  formatPrice: formatIDR,
});

const ORDER: Lang[] = ["en", "id", "ru"];

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sawah-lang");
      if (saved === "en" || saved === "id" || saved === "ru") {
        setLangState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = "en";
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem("sawah-lang", next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLang = () => {
    const idx = ORDER.indexOf(lang);
    setLang(ORDER[(idx + 1) % ORDER.length]);
  };

  const formatPrice = useCallback(
    (idrAmount: number) => formatIDR(idrAmount),
    []
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, formatPrice }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
