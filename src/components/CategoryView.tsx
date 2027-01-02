"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { matchesProductQuery, type CategoryInfo, type Product } from "@/data/products";
import { fetchLiveCategoryByKey, fetchLiveProducts } from "@/lib/catalogSync";
import { useLang } from "./LanguageProvider";

const SUB_ALIASES: Record<string, string[]> = {
  "lampu-gantung": ["lampu-gantung", "pendant-lamp"],
  "pendant-lamp": ["pendant-lamp", "lampu-gantung"],
  "lampu-meja": ["lampu-meja", "table-lamp"],
  "table-lamp": ["table-lamp", "lampu-meja"],
  "lampu-lantai": ["lampu-lantai", "standing-lamp"],
  "standing-lamp": ["standing-lamp", "lampu-lantai"],
  "lampu-dinding": ["lampu-dinding", "wall-lamp"],
  "wall-lamp": ["wall-lamp", "lampu-dinding"],
};

function matchesSubKey(productSub: string, activeSub: string): boolean {
  if (activeSub === "semua") return true;
  const aliases = SUB_ALIASES[activeSub] || [activeSub];
  return aliases.includes(productSub);
}

interface CategoryViewProps {
  category: CategoryInfo;
  products: Product[];
  mode?: "category" | "object";
}

export function CategoryView({ category, products, mode = "category" }: CategoryViewProps) {
  const { lang, formatPrice } = useLang();
  const isEn = lang === "en";
  const isRu = lang === "ru";

  const [liveCategory, setLiveCategory] = useState<CategoryInfo>(category);
  const [liveProducts, setLiveProducts] = useState<Product[]>(products);
  const [activeSub, setActiveSub] = useState("semua");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchLiveProducts(
      mode === "object"
        ? { excludeCategory: "lampu" }
        : { category: category.key }
    ).then((fetched) => {
      if (active && fetched) {
        setLiveProducts(fetched);
      }
    });
    if (mode === "category") {
      fetchLiveCategoryByKey(category.key).then((cat) => {
        if (active && cat) {
          setLiveCategory(cat);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [category.key, mode]);

  // Sync sub-category filter when navigated via ?sub=... (e.g. ?sub=lampu-gantung)
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("sub");
    if (param) {
      const matched = liveCategory.subcategories.find(
        (s) => s.key === param || (SUB_ALIASES[param] || []).includes(s.key)
      );
      setActiveSub(matched ? matched.key : param);
    } else {
      setActiveSub("semua");
    }
  }, [liveCategory]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const activeOption =
    liveCategory.subcategories.find((s) => s.key === activeSub) ||
    liveCategory.subcategories[0];

  const q = query.trim().toLowerCase();

  const visibleProducts = liveProducts.filter((p) => {
    const matchesSub = matchesSubKey(p.subcategory, activeSub);
    return matchesSub && matchesProductQuery(p, q);
  });

  // Group products by sub-category so each gets its own named row
  const knownKeys = new Set(liveCategory.subcategories.map((s) => s.key));
  const matchedGroups = liveCategory.subcategories
    .filter((sub) => sub.key !== "semua")
    .filter((sub) => activeSub === "semua" || sub.key === activeSub)
    .map((sub) => ({
      ...sub,
      items: visibleProducts.filter((p) => matchesSubKey(p.subcategory, sub.key)),
    }))
    .filter((g) => g.items.length > 0);

  const uncategorizedItems = visibleProducts.filter((p) => !knownKeys.has(p.subcategory));
  const groups =
    uncategorizedItems.length > 0
      ? [
          ...matchedGroups,
          {
            key: "lainnya",
            label: uncategorizedItems[0]?.subcategoryLabel || (isEn ? "Other" : "Lainnya"),
            items: uncategorizedItems,
          },
        ]
      : matchedGroups;

  return (
    <>
      <div className="section-head">
        <div className="cat-head-left">
          <p className="eyebrow">
            {isRu
              ? `Подкатегория · ${category.label}`
              : isEn
                ? `Sub-Category ${category.label}`
                : `Sub-Kategori ${category.label}`}
          </p>
          <h2>
            {visibleProducts.length}{" "}
            {isRu
              ? `Коллекция ${category.label}`
              : isEn
                ? `${category.label} Collection`
                : `Koleksi ${category.label}`}
          </h2>

          {/* Left-aligned category dropdown */}
          <div className="cat-dropdown" ref={wrapRef}>
            <button
              type="button"
              className="cat-dropdown-trigger"
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={open}
            >
              <span>{activeOption.label}</span>
              <span className="lang-caret" aria-hidden="true">
                ▾
              </span>
            </button>

            {open && (
              <ul
                className="cat-dropdown-menu"
                role="listbox"
                aria-label={`Filter ${liveCategory.label}`}
              >
                {liveCategory.subcategories.map((sub) => {
                  const isActive = activeSub === sub.key;
                  return (
                    <li key={sub.key} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        className={isActive ? "is-active" : ""}
                        onClick={() => {
                          setActiveSub(sub.key);
                          setOpen(false);
                        }}
                      >
                        {sub.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Search bar */}
        <div className="search-wrap" role="search">
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isRu
                ? `Поиск ${category.label.toLowerCase()}, материал…`
                : isEn
                  ? `Search ${category.label.toLowerCase()}, material…`
                  : `Cari ${category.label.toLowerCase()}, material…`
            }
            aria-label={isEn ? "Search products" : "Cari produk"}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery("")}
              aria-label={isEn ? "Clear search" : "Hapus pencarian"}
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="archival-sub">
          {q
            ? isEn
              ? `No products matching "${query}".`
              : `Tidak ada produk yang cocok dengan "${query}".`
            : isEn
              ? "No products in this sub-category yet."
              : "Belum ada produk di sub-kategori ini."}
        </p>
      ) : (
        <div className="subcat-groups">
          {groups.map((group) => (
            <section
              key={group.key}
              className="subcat-group"
              aria-labelledby={`subcat-${group.key}`}
            >
              <div className="subcat-heading">
                <h3 id={`subcat-${group.key}`}>{group.label}</h3>
                <span className="subcat-count">
                  {group.items.length} {isEn ? "item" : "produk"}
                </span>
              </div>

              <div className="product-grid">
                {group.items.map((product) => (
                  <Link
                    key={product.id}
                    href={`/produk/${product.id}`}
                    className="card"
                  >
                    <div className="card-media">
                      <img
                        src={product.image}
                        alt={product.alt}
                        width={600}
                        height={750}
                        loading="lazy"
                      />
                    </div>
                    <div className="card-body">
                      <p className="card-meta">
                        {product.subcategoryLabel} &middot; {product.shortMaterial}
                      </p>
                      <h4 className="card-title">{product.title}</h4>
                      <div className="card-foot">
                        <span className="card-price">
                          {product.sizes[1]
                            ? formatPrice(product.sizes[1].priceValue)
                            : product.price}
                        </span>
                        <span className="link-btn">Detail</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
