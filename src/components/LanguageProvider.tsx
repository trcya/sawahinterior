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

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement?: new (
          opts: {
            pageLanguage: string;
            includedLanguages: string;
            autoDisplay: boolean;
          },
          containerId: string
        ) => unknown;
      };
    };
  }
}

function setGoogleTranslateCookie(target: Lang) {
  if (typeof document === "undefined") return;
  const val = target === "en" ? "/en/en" : `/en/${target}`;
  document.cookie = `googtrans=${val}; path=/; SameSite=Lax`;
  if (window.location.hostname.includes(".")) {
    document.cookie = `googtrans=${val}; path=/; domain=.${window.location.hostname.replace(/^www\./, "")}; SameSite=Lax`;
  }
}

function applyGoogleTranslateCombo(target: Lang): boolean {
  const select = document.querySelector<HTMLSelectElement>(".goog-te-combo");
  if (!select) return false;
  select.value = target;
  select.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

function loadGoogleTranslateScript(target: Lang) {
  if (typeof window === "undefined") return;
  setGoogleTranslateCookie(target);
  if (applyGoogleTranslateCombo(target)) return;

  window.googleTranslateElementInit = () => {
    const TranslateCtor = window.google?.translate?.TranslateElement;
    if (!TranslateCtor) return;
    new TranslateCtor(
      {
        pageLanguage: "en",
        includedLanguages: "en,id,ru",
        autoDisplay: false,
      },
      "google_translate_element"
    );
    window.setTimeout(() => {
      applyGoogleTranslateCombo(target);
    }, 250);
  };

  if (!document.getElementById("google-translate-script")) {
    const script = document.createElement("script");
    script.id = "google-translate-script";
    script.src =
      "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sawah-lang");
      if (saved === "en" || saved === "id" || saved === "ru") {
        setLangState(saved);
        document.documentElement.lang = saved;
        if (saved !== "en") {
          loadGoogleTranslateScript(saved);
        }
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
    if (next === "en") {
      setGoogleTranslateCookie("en");
      const applied = applyGoogleTranslateCombo("en");
      if (!applied && document.getElementById("google-translate-script")) {
        window.location.reload();
      }
    } else {
      loadGoogleTranslateScript(next);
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
      <div id="google_translate_element" className="sr-only" aria-hidden="true" />
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
