"use client";

import { useEffect, useRef, useState } from "react";
import { useLang, type Lang } from "./LanguageProvider";

function FlagGB() {
  return (
    <svg
      className="flag-icon"
      viewBox="0 0 60 36"
      width="18"
      height="12"
      aria-hidden="true"
    >
      <rect width="60" height="36" fill="#012169" />
      <path d="M0,0 L60,36 M60,0 L0,36" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,36 M60,0 L0,36" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 V36 M0,18 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 V36 M0,18 H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function FlagID() {
  return (
    <svg
      className="flag-icon"
      viewBox="0 0 60 36"
      width="18"
      height="12"
      aria-hidden="true"
    >
      <rect width="60" height="18" fill="#CE1126" />
      <rect y="18" width="60" height="18" fill="#FFFFFF" />
    </svg>
  );
}

function FlagRU() {
  return (
    <svg
      className="flag-icon"
      viewBox="0 0 60 36"
      width="18"
      height="12"
      aria-hidden="true"
    >
      <rect width="60" height="12" fill="#FFFFFF" />
      <rect y="12" width="60" height="12" fill="#0039A6" />
      <rect y="24" width="60" height="12" fill="#D52B1E" />
    </svg>
  );
}

function Flag({ code }: { code: Lang }) {
  if (code === "en") return <FlagGB />;
  if (code === "id") return <FlagID />;
  return <FlagRU />;
}

const OPTIONS: { code: Lang; short: string; label: string }[] = [
  { code: "en", short: "EN", label: "English" },
  { code: "id", short: "ID", label: "Indonesia" },
  { code: "ru", short: "RU", label: "Русский" },
];

export function LangToggle() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const current = OPTIONS.find((o) => o.code === lang) || OPTIONS[0];

  const handleSelect = (code: Lang) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <div className="lang-dropdown" ref={wrapRef}>
      <button
        type="button"
        className="lang-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={
          lang === "id"
            ? "Pilih bahasa"
            : lang === "ru"
              ? "Выберите язык"
              : "Select language"
        }
      >
        <Flag code={current.code} />
        <span>{current.short}</span>
        <span className="lang-caret" aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <ul className="lang-menu" role="listbox" aria-label="Language options">
          {OPTIONS.map((opt) => {
            const isActive = opt.code === lang;
            return (
              <li key={opt.code} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  className={isActive ? "is-active" : ""}
                  onClick={() => handleSelect(opt.code)}
                >
                  <Flag code={opt.code} />
                  <span>{opt.label}</span>
                  <span className="lang-code">{opt.short}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
