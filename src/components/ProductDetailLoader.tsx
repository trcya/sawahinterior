"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/data/products";
import { fetchLiveProductById } from "@/lib/catalogSync";
import { ProductDetailView } from "./ProductDetailView";

interface ProductDetailLoaderProps {
  id: string;
  initialProduct: Product | null;
}

export function ProductDetailLoader({ id, initialProduct }: ProductDetailLoaderProps) {
  const [product, setProduct] = useState<Product | null>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);

  useEffect(() => {
    let active = true;
    fetchLiveProductById(id).then((live) => {
      if (!active) return;
      if (live) setProduct(live);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="pdp-loading" style={{ padding: "4rem 0", textAlign: "center" }}>
        <p className="eyebrow">Loading product…</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state" style={{ padding: "4rem 0", textAlign: "center" }}>
        <h1>Produk tidak ditemukan</h1>
        <p>Produk ini mungkin telah dihapus atau belum tersedia.</p>
        <Link href="/kategori/lampu" className="btn btn-primary">
          Lihat Koleksi
        </Link>
      </div>
    );
  }

  return <ProductDetailView product={product} />;
}
