import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { supabase } from "@/lib/supabase";

const BASE_URL = "https://www.sawahinterior.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/contact",
    "/custom",
    "/object",
    "/project",
    "/kategori/lampu",
    "/kategori/meja",
    "/kategori/kursi",
    "/kategori/mirror",
    "/kategori/wall-decor",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const productIds = new Set(PRODUCTS.map((p) => p.id));
  if (supabase) {
    try {
      const { data } = await supabase.from("products").select("id");
      if (Array.isArray(data)) {
        for (const row of data) {
          if (row?.id) productIds.add(String(row.id));
        }
      }
    } catch {
      // Fallback to static product IDs
    }
  }

  const productRoutes = Array.from(productIds).map((id) => ({
    url: `${BASE_URL}/produk/${id}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}
