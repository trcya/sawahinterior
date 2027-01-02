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

const FALLBACK_USD_PER_IDR = 1 / 16000;
const RATE_CACHE_KEY = "sawah-usd-rate";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  usdRate: number;
  formatPrice: (idrAmount: number) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  usdRate: FALLBACK_USD_PER_IDR,
  formatPrice: (idr) => "$" + Math.round(idr * FALLBACK_USD_PER_IDR),
});

const ORDER: Lang[] = ["en", "id", "ru"];

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [usdRate, setUsdRate] = useState<number>(FALLBACK_USD_PER_IDR);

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

    // Load cached live IDR -> USD rate or fetch once per session
    try {
      const cached = sessionStorage.getItem(RATE_CACHE_KEY);
      if (cached) {
        const parsed = Number(cached);
        if (parsed > 0) {
          setUsdRate(parsed);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    fetch("https://open.er-api.com/v6/latest/IDR")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const rate = data?.rates?.USD;
        if (typeof rate === "number" && rate > 0) {
          setUsdRate(rate);
          try {
            sessionStorage.setItem(RATE_CACHE_KEY, String(rate));
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {
        // Keep safe fallback rate
      });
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
    (idrAmount: number) => {
      if (lang === "id") {
        return "Rp" + Math.round(idrAmount).toLocaleString("id-ID");
      }
      const usd = idrAmount * usdRate;
      return (
        "$" +
        usd.toLocaleString("en-US", {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }) +
        " USD"
      );
    },
    [lang, usdRate]
  );

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, toggleLang, usdRate, formatPrice }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
