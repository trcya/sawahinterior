"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "./LanguageProvider";
import { LangToggle } from "./LangToggle";
import { SkyToggle } from "./ui/sky-toggle";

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
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const isTransparent = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`site-header${isHome ? " is-home" : ""}${
        isTransparent ? " is-transparent" : ""
      }`}
    >
      <div className="container header-inner header-inner-centered">
        {/* Left: hamburger on mobile + logo on subpages */}
        <div className="header-left-slot">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>

          {!isHome && (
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
        </div>

        {/* Center: desktop nav */}
        <nav className="site-nav" aria-label={t.aria}>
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
          <Link href="/contact">{t.contact}</Link>
        </nav>

        <div className="header-actions">
          <LangToggle />
          <SkyToggle />
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          <div className="container mobile-drawer-inner">
            <div className="mobile-group">
              <Link
                href="/kategori/lampu"
                className="mobile-main-link"
                onClick={() => setMobileOpen(false)}
              >
                {t.lighting}
              </Link>
              <div className="mobile-sub-links">
                {LIGHTING_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mobile-group">
              <Link
                href="/object"
                className="mobile-main-link"
                onClick={() => setMobileOpen(false)}
              >
                {t.object}
              </Link>
              <div className="mobile-sub-links">
                {OBJECT_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/custom"
              className="mobile-main-link"
              onClick={() => setMobileOpen(false)}
            >
              {t.moreCustom}
            </Link>
            <Link
              href="/about"
              className="mobile-main-link"
              onClick={() => setMobileOpen(false)}
            >
              {t.about}
            </Link>
            <Link
              href="/contact"
              className="mobile-main-link"
              onClick={() => setMobileOpen(false)}
            >
              {t.contact}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
