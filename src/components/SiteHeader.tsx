"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "./LanguageProvider";
import { LangToggle } from "./LangToggle";
import { ThemeToggle } from "./ThemeToggle";

const NAV_COPY = {
  en: {
    aria: "Main navigation",
    category: "Our Category",
    project: "Our Project",
    collection: "Collection",
    about: "About",
    contact: "Contact",
  },
  id: {
    aria: "Navigasi utama",
    category: "Our Category",
    project: "Our Project",
    collection: "Koleksi",
    about: "Tentang",
    contact: "Kontak",
  },
  ru: {
    aria: "Основная навигация",
    category: "Категории",
    project: "Проекты",
    collection: "Коллекция",
    about: "О нас",
    contact: "Контакты",
  },
};

export function SiteHeader() {
  const { lang } = useLang();
  const pathname = usePathname();
  const t = NAV_COPY[lang];

  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const isTransparent = isHome && !scrolled;

  return (
    <header
      className={`site-header${isHome ? " is-home" : ""}${
        isTransparent ? " is-transparent" : ""
      }`}
    >
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Sawah Interior">
          <img
            src="/images/logo.webp"
            alt="Sawah Interior — Custom Interior & Furniture"
            className="brand-logo"
            width={180}
            height={54}
          />
        </Link>

        <nav className="site-nav" aria-label={t.aria}>
          <Link href="/#kategori">{t.category}</Link>
          <Link href="/project">{t.project}</Link>
          <Link href="/#tentang">{t.about}</Link>
          <Link href="/#kontak">{t.contact}</Link>
        </nav>

        <div className="header-actions">
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
