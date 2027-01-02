"use client";

import Link from "next/link";
import { useLang } from "./LanguageProvider";

const LIGHTING_COLLECTION = [
  {
    title: "PENDANT LAMP",
    href: "/kategori/lampu",
    image: "/images/lamp-pendant.jpg",
  },
  {
    title: "TABLE LAMP",
    href: "/kategori/lampu",
    image: "/images/decor.jpg",
  },
  {
    title: "STANDING LAMP",
    href: "/kategori/lampu",
    image: "/images/decor.jpg",
  },
  {
    title: "WALL LAMP",
    href: "/kategori/lampu",
    image: "/images/decor.jpg",
  },
];

const OBJECT_COLLECTION = [
  {
    title: "TABLE",
    href: "/kategori/meja",
    image: "/images/table.jpg",
  },
  {
    title: "CHAIR",
    href: "/kategori/kursi",
    image: "/images/chair.jpg",
  },
  {
    title: "MIRROR",
    href: "/custom",
    image: "/images/cabinet.jpg",
  },
  {
    title: "WALL DECOR",
    href: "/custom",
    image: "/images/hero.jpg",
  },
];

export function CatalogSection() {
  const { lang } = useLang();
  const isRu = lang === "ru";
  const isId = lang === "id";

  const viewAllLabel = isRu ? "СМОТРЕТЬ ВСЕ" : isId ? "LIHAT SEMUA" : "VIEW ALL";
  const viewProductLabel = isRu
    ? "СМОТРЕТЬ →"
    : isId
      ? "LIHAT PRODUK →"
      : "VIEW PRODUCT →";

  return (
    <section id="kategori" className="section">
      <div className="container collection-rows">
        {/* Row 1: LIGHTING COLLECTION */}
        <div className="collection-row">
          <div className="collection-head">
            <h2>{isRu ? "КОЛЛЕКЦИЯ ОСВЕЩЕНИЯ" : "LIGHTING COLLECTION"}</h2>
            <Link href="/kategori/lampu" className="collection-view-all">
              {viewAllLabel}
            </Link>
          </div>

          <div className="collection-grid">
            {LIGHTING_COLLECTION.map((item) => (
              <Link key={item.title} href={item.href} className="collection-tile">
                <img
                  src={item.image}
                  alt={item.title}
                  width={480}
                  height={600}
                  loading="lazy"
                />
                <div className="collection-tile-veil" aria-hidden="true" />
                <div className="collection-tile-label">
                  <h3>{item.title}</h3>
                  <span>{viewProductLabel}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Row 2: OBJECT COLLECTION */}
        <div className="collection-row">
          <div className="collection-head">
            <h2>{isRu ? "КОЛЛЕКЦИЯ ОБЪЕКТОВ" : "OBJECT COLLECTION"}</h2>
            <Link href="/kategori/meja" className="collection-view-all">
              {viewAllLabel}
            </Link>
          </div>

          <div className="collection-grid">
            {OBJECT_COLLECTION.map((item) => (
              <Link key={item.title} href={item.href} className="collection-tile">
                <img
                  src={item.image}
                  alt={item.title}
                  width={480}
                  height={600}
                  loading="lazy"
                />
                <div className="collection-tile-veil" aria-hidden="true" />
                <div className="collection-tile-label">
                  <h3>{item.title}</h3>
                  <span>{viewProductLabel}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
