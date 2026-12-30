import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/CategoryView";
import { SiteHeader } from "@/components/SiteHeader";
import {
  CATEGORY_CARDS,
  PRODUCTS,
  getCategoryBySlug,
} from "@/data/products";

export function generateStaticParams() {
  return CATEGORY_CARDS.map((cat) => ({ slug: cat.key }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "Kategori Tidak Ditemukan — Sawah Interior" };
  return {
    title: `${category.label} — Sawah Interior`,
    description: category.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const categoryProducts = PRODUCTS.filter((p) => p.category === category.key);
  const otherCategories = CATEGORY_CARDS.filter((c) => c.key !== category.key);
  const year = new Date().getFullYear();

  return (
    <>
      <div className="film-grain" aria-hidden="true" />

      <SiteHeader />

      <main>
        {/* Straight to collection: compact breadcrumb + sub-category dropdown, search & products */}
        <section className="section">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Beranda</Link>
              <span aria-hidden="true">/</span>
              <Link href="/#kategori">Our Category</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{category.label}</span>
            </nav>

            <CategoryView category={category} products={categoryProducts} />
          </div>
        </section>

        {/* Quick browse other categories */}
        <section className="section section-tinted section-archival">
          <div className="container">
            <div className="archival-head">
              <p className="eyebrow">Arsip Lainnya</p>
              <h2>Kategori Lain</h2>
            </div>
            <div className="category-grid category-grid-three">
              {otherCategories.map((cat) => (
                <Link
                  key={cat.key}
                  href={`/kategori/${cat.key}`}
                  className="category-card"
                >
                  <div className="category-media">
                    <img
                      src={cat.image}
                      alt={cat.alt}
                      width={480}
                      height={600}
                      loading="lazy"
                    />
                  </div>
                  <div className="category-meta">
                    <span className="category-roman">No. {cat.roman}</span>
                    <h3>{cat.label}</h3>
                    <p>{cat.subtitle}</p>
                  </div>
                </Link>
              ))}
            </div>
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
            &copy; {year} Sawah Interior &middot; Arsip Mebel Lawas Kayu Jati &amp; Rotan.
          </p>
        </div>
      </footer>
    </>
  );
}
