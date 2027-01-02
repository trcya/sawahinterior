import type { CategoryInfo, CategorySlug, Product, ProductAddon, ProductColor, ProductOptionGroup } from "@/data/products";
import { supabase } from "./supabase";

export const STORAGE_KEY_PRODUCTS = "sawah-admin-products";
export const STORAGE_KEY_TILES = "sawah-admin-collection-tiles";

export function sanitizeImageUrl(url?: string | null, fallback = "/images/decor.jpg"): string {
  const clean = (url || "").trim();
  if (!clean) return fallback;
  if (
    clean.startsWith("/") ||
    clean.startsWith("https://") ||
    clean.startsWith("http://") ||
    clean.startsWith("data:image/") ||
    clean.startsWith("blob:")
  ) {
    return clean;
  }
  return fallback;
}

export interface DbProductRow {
  id: string;
  title: string;
  category: CategorySlug;
  subcategory: string;
  subcategory_label: string;
  category_label: string;
  short_material: string;
  material: string;
  materials: string[];
  finishing?: string | null;
  price: string;
  dimensi: string;
  lead_time: string;
  note: string | null;
  description: string;
  image: string;
  gallery: string[];
  alt: string;
  sizes: Product["sizes"];
  addons?: ProductAddon[] | null;
  colors?: ProductColor[] | null;
  option_groups?: ProductOptionGroup[] | null;
}

export function rowToProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    subcategory: row.subcategory,
    subcategoryLabel: row.subcategory_label,
    categoryLabel: row.category_label,
    shortMaterial: row.short_material,
    material: row.material,
    materials: row.materials || [],
    finishing: row.finishing || undefined,
    price: row.price,
    dimensi: row.dimensi,
    leadTime: row.lead_time,
    note: row.note || undefined,
    desc: row.description,
    image: sanitizeImageUrl(row.image),
    gallery: (row.gallery && row.gallery.length ? row.gallery : [row.image]).map((g) =>
      sanitizeImageUrl(g)
    ),
    alt: row.alt,
    sizes: row.sizes || [],
    addons: Array.isArray(row.addons) ? row.addons : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    optionGroups: Array.isArray(row.option_groups) ? row.option_groups : [],
  };
}

export async function fetchLiveProducts(
  filter: { category?: CategorySlug; excludeCategory?: CategorySlug }
): Promise<Product[] | null> {
  if (supabase) {
    let query = supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter.category) {
      query = query.eq("category", filter.category);
    } else if (filter.excludeCategory) {
      query = query.neq("category", filter.excludeCategory);
    }

    const { data, error } = await query;
    if (!error && data && data.length > 0) {
      return (data as DbProductRow[]).map(rowToProduct);
    }
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (saved) {
      const parsed = JSON.parse(saved) as Product[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        if (filter.category) {
          return parsed.filter((p) => p.category === filter.category);
        }
        if (filter.excludeCategory) {
          return parsed.filter((p) => p.category !== filter.excludeCategory);
        }
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }

  return null;
}

export async function fetchLiveProductById(id: string): Promise<Product | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return rowToProduct(data as DbProductRow);
    }
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (saved) {
      const parsed = JSON.parse(saved) as Product[];
      if (Array.isArray(parsed)) {
        return parsed.find((p) => p.id === id) || null;
      }
    }
  } catch {
    // Ignore storage errors
  }

  return null;
}

export async function fetchLiveCategoryByKey(
  key: CategorySlug
): Promise<CategoryInfo | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("key", key)
      .maybeSingle();

    if (!error && data) {
      return data as CategoryInfo;
    }
  }

  try {
    const saved = localStorage.getItem("sawah-admin-categories");
    if (saved) {
      const parsed = JSON.parse(saved) as CategoryInfo[];
      if (Array.isArray(parsed)) {
        return parsed.find((c) => c.key === key) || null;
      }
    }
  } catch {
    // Ignore storage errors
  }

  return null;
}
