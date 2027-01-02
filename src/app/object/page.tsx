import type { Metadata } from "next";
import Link from "next/link";
import { CategoryView } from "@/components/CategoryView";
import { SiteHeader } from "@/components/SiteHeader";
import { PRODUCTS, type CategoryInfo } from "@/data/products";

export const metadata: Metadata = {
  title: "Object Collection — Sawah Interior | Bali",
  description:
    "Koleksi Table, Chair, Cabinet, Mirror, dan Wall Decor custom dari Sawah Interior, Kerobokan, Bali.",
};

const OBJECT_CATEGORY: CategoryInfo = {
  key: "meja",
  roman: "II",
  label: "Object",
  subtitle: "Table, Chair, Cabinet & Wall Decor",
  description:
    "Koleksi furniture dan objek interior custom berbahan kayu, rotan, kain linen, dan kuningan dari workshop kami di Bali.",
  image: "/images/table.jpg",
  alt: "Koleksi Object Sawah Interior",
  subcategories: [
    { key: "semua", label: "All Objects" },
    { key: "meja-makan", label: "Meja Makan" },
    { key: "meja-kopi", label: "Meja Kopi" },
    { key: "kursi-santai", label: "Kursi Santai" },
    { key: "sofa", label: "Sofa Linen" },
    { key: "bufet", label: "Bufet Credenza" },
  ],
};

export default function ObjectPage() {
  const objectProducts = PRODUCTS.filter((p) => p.category !== "lampu");
  const year = new Date().getFullYear();

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Object</span>
            </nav>

            <CategoryView category={OBJECT_CATEGORY} products={objectProducts} />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <img
            src="/images/logo.webp"
            alt="Sawah Interior"
            className="brand-logo brand-logo-footer"
            width={160}
            height={48}
          />
          <p className="footer-note">
            &copy; {year} Sawah Interior &middot; Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali.
          </p>
        </div>
      </footer>
    </>
  );
}
