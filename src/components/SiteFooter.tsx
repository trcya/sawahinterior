"use client";

import BeamWordmarkFooter from "./BeamWordmarkFooter";

const WHATSAPP_PATH = (
  <path
    d="M12.04 3C7.05 3 3 7.05 3 12.04c0 1.6.42 3.16 1.21 4.53L3 21l4.55-1.19a9.01 9.01 0 0 0 4.49 1.19c4.99 0 9.04-4.05 9.04-9.04C21.08 7.05 17.03 3 12.04 3Zm4.97 12.69c-.21.59-1.22 1.13-1.69 1.2-.43.06-.99.09-1.59-.1-.37-.12-.84-.27-1.45-.54-2.56-1.11-4.23-3.7-4.36-3.87-.13-.17-1.04-1.38-1.04-2.64 0-1.25.66-1.87.89-2.13.23-.26.51-.32.68-.32h.49c.16 0 .37-.06.58.44.21.51.72 1.76.78 1.89.06.13.1.28.02.45-.09.17-.13.28-.26.43-.13.15-.27.34-.38.46-.13.13-.26.27-.11.52.15.26.65 1.07 1.4 1.74.96.86 1.77 1.13 2.03 1.25.26.13.4.11.55-.06.15-.17.64-.74.81-.99.17-.26.34-.21.58-.13.23.09 1.49.7 1.75.83.26.13.43.19.49.3.06.1.06.6-.15 1.18Z"
    fill="currentColor"
  />
);

const GMAIL_ICON = (
  <g
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6.2 8.5-6.2" />
  </g>
);

const THREADS_ICON = (
  <path
    d="M12.2 21c-4.9 0-8.2-3.4-8.2-8.9C4 6.5 7.4 3 12.2 3c4.7 0 7.7 3.1 7.8 7.5 0 3.3-1.8 5.2-4.2 5.2-1.3 0-2.3-.7-2.6-1.9-.7 1.2-1.9 1.9-3.3 1.9-2 0-3.5-1.5-3.5-3.5 0-2.2 1.7-3.8 4.2-3.8 1.1 0 2 .3 2.7.8 0-1.6-.8-2.6-2.3-2.6-1.2 0-2.1.5-2.6 1.4l-1.5-.8C7.6 5.6 9.1 4.9 11 4.9c2.7 0 4.3 1.7 4.3 4.5v3.2c0 1 .4 1.5 1.1 1.5 1.2 0 2-1.3 2-3.5 0-3.5-2.3-6-6.2-6-3.9 0-6.5 2.7-6.5 7.5 0 4.6 2.6 7.3 6.5 7.3 1.8 0 3.4-.5 4.7-1.5l1 1.3c-1.5 1.2-3.5 1.8-5.7 1.8Zm-1.5-6.9c1.3 0 2.3-.9 2.3-2.2v-.6c-.6-.4-1.3-.7-2.2-.7-1.4 0-2.3.8-2.3 1.8 0 1 .9 1.7 2.2 1.7Z"
    fill="currentColor"
  />
);

const TIKTOK_ICON = (
  <path
    d="M14.5 3.5v10.2a3.7 3.7 0 1 1-2.6-3.55"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const TIKTOK_FULL_ICON = (
  <g
    fill="none"
    stroke="currentColor"
    strokeWidth="1.65"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {TIKTOK_ICON}
    <path d="M14.5 3.5c.6 2.4 2.4 4.1 4.8 4.4" />
  </g>
);

export function SiteFooter() {
  return (
    <BeamWordmarkFooter
      brand="Sawah Interior"
      wordmark="SAWAH INTERIOR"
      logoSrc="/images/logo.webp"
      cut={0.04}
      company="Sawah Interior · Est. 2005 · Bali"
      background="#4a070d"
      ink="#f5efe1"
      muted="#f5efe1"
      accent="#e5d3af"
      wordTop="#790d16"
      wordFoot="#2a0306"
      socials={[
        {
          label: "WhatsApp",
          href: "https://wa.me/6281236281209",
          icon: WHATSAPP_PATH,
        },
        {
          label: "Instagram",
          href: "https://instagram.com",
          icon: "instagram",
        },
        {
          label: "Gmail",
          href: "mailto:sawahinterior01@gmail.com",
          icon: GMAIL_ICON,
        },
        {
          label: "Threads",
          href: "https://threads.net",
          icon: THREADS_ICON,
        },
        {
          label: "TikTok",
          href: "https://tiktok.com",
          icon: TIKTOK_FULL_ICON,
        },
      ]}
      credits={[
        {
          icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2.2" />
            </svg>
          ),
          lead: "Workshop: ",
          label: "Jl. Raya Kedampang No. 80, Kerobokan Kelod, Bali",
        },
        {
          icon: <svg viewBox="0 0 24 24">{WHATSAPP_PATH}</svg>,
          lead: "Phone / WhatsApp: ",
          label: "+62 812-3628-1209",
          href: "https://wa.me/6281236281209",
        },
        {
          icon: <svg viewBox="0 0 24 24">{GMAIL_ICON}</svg>,
          lead: "Gmail: ",
          label: "sawahinterior01@gmail.com",
          href: "mailto:sawahinterior01@gmail.com",
        },
      ]}
      columns={[
        {
          title: "Collections",
          links: [
            { label: "Lighting", href: "/kategori/lampu" },
            { label: "Object", href: "/object" },
            { label: "Mirror", href: "/kategori/mirror" },
            { label: "Wall Decor", href: "/kategori/wall-decor" },
          ],
        },
        {
          title: "Studio",
          links: [
            { label: "More Custom", href: "/custom" },
            { label: "About Us", href: "/about" },
            { label: "Our Project", href: "/project" },
            { label: "Contact", href: "/contact" },
          ],
        },
      ]}
    />
  );
}
