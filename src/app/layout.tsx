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
  metadataBase: new URL("https://www.sawahinterior.com"),
  title:
    "Sawah Interior — Custom Lighting & Furniture Workshop Bali | Est. 2005",
  description:
    "Custom lighting & furniture workshop in Kerobokan, Badung, Bali since 2005. Handcrafted rattan pendant lamps, teak dining tables, lounge chairs, mirrors & bespoke interior decor.",
  keywords: [
    "workshop bali",
    "furniture workshop bali",
    "custom lighting bali",
    "lampu rotan bali",
    "custom furniture kerobokan",
    "sawah interior bali",
  ],
  openGraph: {
    title: "Sawah Interior — Custom Lighting & Furniture Workshop Bali",
    description:
      "Handcrafted custom lighting, rattan lamps, and teak furniture from our Kerobokan, Bali workshop since 2005.",
    url: "https://www.sawahinterior.com",
    siteName: "Sawah Interior",
    type: "website",
  },
  icons: {
    icon: [{ url: "/icon.webp", type: "image/webp" }],
    shortcut: [{ url: "/icon.webp", type: "image/webp" }],
    apple: [{ url: "/icon.webp", type: "image/webp" }],
  },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "FurnitureStore",
  name: "Sawah Interior",
  url: "https://www.sawahinterior.com",
  image: "https://www.sawahinterior.com/images/sawah-now.webp",
  telephone: "+62-812-3628-1209",
  email: "halo@sawahinterior.id",
  foundingDate: "2005",
  description:
    "Custom lighting & furniture workshop in Kerobokan, Badung, Bali specializing in rattan lamps, teak furniture, mirrors, and bespoke interior decor.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jl. Raya Kedampang No. 80, Kerobokan Kelod",
    addressLocality: "Badung",
    addressRegion: "Bali",
    addressCountry: "ID",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
