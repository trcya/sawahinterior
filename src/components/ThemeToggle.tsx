"use client";

import { useEffect, useState } from "react";
import { useLang } from "./LanguageProvider";

export function ThemeToggle() {
  const { lang } = useLang();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("sawah-theme", next);
    } catch {
      // Ignore storage restrictions
    }
  };

  const isDark = theme === "dark";
  const label =
    lang === "ru"
      ? isDark
        ? "Светлая"
        : "Тёмная"
      : lang === "en"
        ? isDark
          ? "Light"
          : "Dark"
        : isDark
          ? "Terang"
          : "Gelap";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
    >
      <span aria-hidden="true">{isDark ? "☀" : "☾"}</span>
      <span className="theme-label">{label}</span>
    </button>
  );
}
