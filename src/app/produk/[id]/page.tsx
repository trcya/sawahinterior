import type { Metadata } from "next";
import { ProductDetailLoader } from "@/components/ProductDetailLoader";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PRODUCTS, getProductById } from "@/data/products";

export const dynamicParams = true;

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
  const product = getProductById(id) || null;

  return (
    <>
      <SiteHeader />

      <main className="pdp-main">
        <div className="container">
          <ProductDetailLoader id={id} initialProduct={product} />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
