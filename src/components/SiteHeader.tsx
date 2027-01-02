"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "./LanguageProvider";
import { LangToggle } from "./LangToggle";

const LIGHTING_ITEMS = [
  { label: "Pendant Lamp", href: "/kategori/lampu?sub=lampu-gantung" },
  { label: "Table Lamp", href: "/kategori/lampu?sub=lampu-meja" },
  { label: "Floor Lamp", href: "/kategori/lampu?sub=lampu-lantai" },
  { label: "Wall Lamp", href: "/kategori/lampu?sub=lampu-dinding" },
];

const OBJECT_ITEMS = [
  { label: "Table", href: "/kategori/meja" },
  { label: "Chair", href: "/kategori/kursi" },
  { label: "Mirror", href: "/kategori/mirror" },
  { label: "Wall Decor", href: "/kategori/wall-decor" },
];

const NAV_COPY = {
  en: {
    aria: "Main navigation",
    lighting: "LIGHTING",
    object: "OBJECT",
    moreCustom: "MORE CUSTOM",
    about: "ABOUT",
    contact: "CONTACT",
  },
  id: {
    aria: "Navigasi utama",
    lighting: "LIGHTING",
    object: "OBJECT",
    moreCustom: "MORE CUSTOM",
    about: "ABOUT",
    contact: "CONTACT",
  },
  ru: {
    aria: "Основная навигация",
    lighting: "ОСВЕЩЕНИЕ",
    object: "ОБЪЕКТЫ",
    moreCustom: "НА ЗАКАЗ",
    about: "О НАС",
    contact: "КОНТАКТЫ",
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
      <div className="container header-inner header-inner-centered">
        {isHome ? (
          <div className="header-spacer" aria-hidden="true" />
        ) : (
          <Link href="/" className="brand" aria-label="Sawah Interior">
            <img
              src="/images/logo.webp"
              alt="Sawah Interior — Custom Interior & Furniture"
              className="brand-logo"
              width={180}
              height={54}
            />
          </Link>
        )}

        <nav className="site-nav" aria-label={t.aria}>
          {/* LIGHTING dropdown */}
          <div className="nav-dropdown">
            <Link href="/kategori/lampu" className="nav-dropdown-trigger">
              {t.lighting}
              <span className="nav-caret" aria-hidden="true">
                ▾
              </span>
            </Link>
            <ul className="nav-dropdown-menu" aria-label="Lighting categories">
              {LIGHTING_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* OBJECT dropdown */}
          <div className="nav-dropdown">
            <Link href="/object" className="nav-dropdown-trigger">
              {t.object}
              <span className="nav-caret" aria-hidden="true">
                ▾
              </span>
            </Link>
            <ul className="nav-dropdown-menu" aria-label="Object categories">
              {OBJECT_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <Link href="/custom">{t.moreCustom}</Link>
          <Link href="/about">{t.about}</Link>
          <Link href="/#kontak">{t.contact}</Link>
        </nav>

        <div className="header-actions">
          <LangToggle />
        </div>
      </div>
    </header>
  );
}
