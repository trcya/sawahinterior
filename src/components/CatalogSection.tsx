"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEFAULT_COLLECTION_TILES,
  type CollectionTile,
} from "@/data/products";
import { STORAGE_KEY_TILES } from "@/lib/catalogSync";
import { supabase } from "@/lib/supabase";
import { useLang } from "./LanguageProvider";
import { ScrollReveal } from "./ScrollReveal";

function mergeDefaultTileHrefs(parsed: CollectionTile[]): CollectionTile[] {
  return parsed.map((tile) => {
    const def = DEFAULT_COLLECTION_TILES.find((d) => d.id === tile.id);
    if (
      def &&
      (tile.href === "/kategori/lampu" || tile.href === "/custom") &&
      def.href !== tile.href
    ) {
      return { ...tile, href: def.href };
    }
    return tile;
  });
}

interface CatalogSectionProps {
  initialTiles?: CollectionTile[];
}

export function CatalogSection({ initialTiles }: CatalogSectionProps) {
  const { lang } = useLang();
  const isRu = lang === "ru";
  const isId = lang === "id";

  const [tiles, setTiles] = useState<CollectionTile[]>(
    initialTiles && initialTiles.length > 0
      ? mergeDefaultTileHrefs(initialTiles)
      : DEFAULT_COLLECTION_TILES
  );

  useEffect(() => {
    let active = true;

    async function loadTiles() {
      if (supabase) {
        const { data, error } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", "collection_tiles")
          .maybeSingle();

        if (!active) return;
        if (!error && Array.isArray(data?.value) && data.value.length > 0) {
          setTiles(mergeDefaultTileHrefs(data.value as CollectionTile[]));
          return;
        }
      }

      if (initialTiles && initialTiles.length > 0) return;

      try {
        const saved = localStorage.getItem(STORAGE_KEY_TILES);
        if (saved && active) {
          const parsed = JSON.parse(saved) as CollectionTile[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTiles(mergeDefaultTileHrefs(parsed));
          }
        }
      } catch {
        // Ignore corrupt storage
      }
    }

    loadTiles();
    return () => {
      active = false;
    };
  }, [initialTiles]);

  const lightingTiles = tiles.filter((t) => t.group === "lighting");
  const objectTiles = tiles.filter((t) => t.group === "object");

  const renderTileImg = (item: CollectionTile) => {
    const canOptimize = item.image.startsWith("/") || item.image.startsWith("https://");
    if (canOptimize) {
      return (
        <Image
          src={item.image}
          alt={item.title}
          width={480}
          height={600}
          sizes="(max-width: 600px) 50vw, 25vw"
          quality={75}
          loading="lazy"
          style={{ objectPosition: item.imagePosition || "50% 50%" }}
        />
      );
    }
    return (
      <img
        src={item.image}
        alt={item.title}
        width={480}
        height={600}
        loading="lazy"
        style={{ objectPosition: item.imagePosition || "50% 50%" }}
      />
    );
  };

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
          <ScrollReveal className="collection-head">
            <h2>{isRu ? "КОЛЛЕКЦИЯ ОСВЕЩЕНИЯ" : "LIGHTING COLLECTION"}</h2>
            <Link href="/kategori/lampu" className="collection-view-all">
              {viewAllLabel}
            </Link>
          </ScrollReveal>

          <div className="collection-grid">
            {lightingTiles.map((item, idx) => (
              <ScrollReveal key={item.id} delayMs={idx * 70}>
                <Link href={item.href} className="collection-tile">
                  {renderTileImg(item)}
                  <div className="collection-tile-veil" aria-hidden="true" />
                  <div className="collection-tile-label">
                    <h3>{item.title}</h3>
                    <span>{viewProductLabel}</span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>

        {/* Row 2: OBJECT COLLECTION */}
        <div className="collection-row">
          <ScrollReveal className="collection-head">
            <h2>{isRu ? "КОЛЛЕКЦИЯ ОБЪЕКТОВ" : "OBJECT COLLECTION"}</h2>
            <Link href="/object" className="collection-view-all">
              {viewAllLabel}
            </Link>
          </ScrollReveal>

          <div className="collection-grid">
            {objectTiles.map((item, idx) => (
              <ScrollReveal key={item.id} delayMs={idx * 70}>
                <Link href={item.href} className="collection-tile">
                  {renderTileImg(item)}
                  <div className="collection-tile-veil" aria-hidden="true" />
                  <div className="collection-tile-label">
                    <h3>{item.title}</h3>
                    <span>{viewProductLabel}</span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
