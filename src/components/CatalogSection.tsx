"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORY_CARDS, type CategoryInfo } from "@/data/products";
import { supabase } from "@/lib/supabase";
import { useLang } from "./LanguageProvider";

const STORAGE_KEY_CATEGORIES = "sawah-admin-categories";

export function CatalogSection() {
  const { lang } = useLang();
  const isEn = lang === "en";
  const isRu = lang === "ru";

  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORY_CARDS);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      let loadedCats = false;

      if (supabase) {
        const { data, error } = await supabase
          .from("categories")
          .select("*")
          .order("created_at", { ascending: true });

        if (!active) return;

        if (!error && data && data.length > 0) {
          setCategories(data as CategoryInfo[]);
          loadedCats = true;
        }
      }

      if (!active || loadedCats) return;

      try {
        const savedCats = localStorage.getItem(STORAGE_KEY_CATEGORIES);
        if (savedCats) {
          const parsed = JSON.parse(savedCats) as CategoryInfo[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCategories(parsed);
          }
        }
      } catch {
        // Ignore corrupt storage
      }
    }

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="kategori" className="section section-tinted section-archival">
      <div className="container">
        <div className="archival-head">
          <p className="eyebrow">
            {isRu
              ? "Раздел I · Архив"
              : isEn
                ? "Part I · Curated Archive"
                : "Bagian I · Arsip Pilihan"}
          </p>
          <h2>{isRu ? "Категории" : "Our Category"}</h2>
          <p className="archival-sub">
            {isRu
              ? "Выберите категорию ниже, чтобы открыть её страницу и подкатегории."
              : isEn
                ? "Select a category below to open its dedicated page and sub-categories."
                : "Pilih kategori di bawah untuk membuka halaman khusus beserta sub-kategorinya."}
          </p>
        </div>

        <div className="category-grid">
          {categories.map((cat) => (
            <Link
              key={cat.key}
              href={`/kategori/${cat.key}`}
              className="category-card"
              aria-label={`${isEn ? "Open category" : "Buka halaman kategori"} ${cat.label}`}
            >
              <div className="category-media">
                <img
                  src={cat.image}
                  alt={cat.alt || cat.label}
                  width={480}
                  height={600}
                  loading="lazy"
                  style={{ objectPosition: cat.imagePosition || "50% 50%" }}
                />
              </div>
              <div className="category-meta">
                <span className="category-roman">No. {cat.roman}</span>
                <h3>{cat.label}</h3>
                <p>{cat.subtitle}</p>
                <span className="category-link-cue">
                  {isRu
                    ? "Открыть →"
                    : isEn
                      ? "Open archive →"
                      : "Buka arsip →"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
