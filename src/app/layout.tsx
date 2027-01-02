import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sawah Interior — Custom Lighting & Furniture | Est. 2005 Bali",
  description:
    "Berdiri sejak 2005 di Kerobokan, Badung, Bali. Toko dan workshop furniture custom, aksesoris interior, serta lampu hias berbahan kayu, kain, rotan, rotan sintetis, dan benang.",
  icons: {
    icon: [{ url: "/icon.webp", type: "image/webp" }],
    shortcut: [{ url: "/icon.webp", type: "image/webp" }],
    apple: [{ url: "/icon.webp", type: "image/webp" }],
  },
};

const themeInitScript = `
(() => {
  try {
    const saved = localStorage.getItem("sawah-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = saved || (prefersDark ? "dark" : "light");

    const cores = navigator.hardwareConcurrency || 8;
    const mem = navigator.deviceMemory || 8;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    if (cores <= 4 || mem <= 4 || saveData) {
      document.documentElement.dataset.lowSpec = "true";
    }
  } catch {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${cormorant.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preconnect"
          href="https://brwrlpmyhufbtbqsxxja.supabase.co"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
