import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/ProductDetailView";
import { SiteHeader } from "@/components/SiteHeader";
import { PRODUCTS, getProductById } from "@/data/products";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: "Produk Tidak Ditemukan — Sawah Interior" };
  return {
    title: `${product.title} — Sawah Interior`,
    description: product.desc,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();

  const year = new Date().getFullYear();

  return (
    <>
      <SiteHeader />

      <main className="pdp-main">
        <div className="container">
          <ProductDetailView product={product} />
        </div>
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
