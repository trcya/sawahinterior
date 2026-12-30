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
        {/* Lawas split 50/50 banner: text left, full-bleed preview image right */}
        <section className="category-split-hero section-tinted section-archival">
          <div className="category-split-text">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Beranda</Link>
              <span aria-hidden="true">/</span>
              <Link href="/#kategori">Our Category</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{category.label}</span>
            </nav>

            <p className="eyebrow">Arsip No. {category.roman}</p>
            <h1>{category.label}</h1>
            <p className="hero-lead">{category.description}</p>
            <Link href="/#kategori" className="link-btn">
              &larr; Kembali ke Our Category
            </Link>
          </div>

          <div className="category-split-media">
            {category.key === "kursi" ? (
              <div className="preview-crossfade" aria-label="Preview koleksi kursi">
                <img
                  src="/images/chair.jpg"
                  alt="Preview Kursi Santai Padi berbahan kayu jati dan rotan"
                  width={900}
                  height={900}
                  className="preview-slide preview-slide-a"
                />
                <img
                  src="/images/sofa.jpg"
                  alt="Preview Sofa Linen Kapas berbahan kayu jati dan linen krem"
                  width={900}
                  height={900}
                  className="preview-slide preview-slide-b"
                />
              </div>
            ) : (
              <img
                src={category.image}
                alt={category.alt}
                width={900}
                height={900}
              />
            )}
          </div>
        </section>

        {/* Sub-category filter & products */}
        <section className="section">
          <div className="container">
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
