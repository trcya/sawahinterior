import { CatalogSection } from "@/components/CatalogSection";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { HomeSections } from "@/components/HomeSections";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { CollectionTile } from "@/data/products";
import type { ProjectItem } from "@/data/projects";
import {
  normalizeHeroBg,
  type HeroBackgroundSettings,
} from "@/data/siteSettings";
import { supabase } from "@/lib/supabase";

export const revalidate = 30;

export default async function HomePage() {
  let initialHeroBg: HeroBackgroundSettings | undefined;
  let initialTiles: CollectionTile[] | undefined;
  let initialProjects: ProjectItem[] | undefined;

  if (supabase) {
    try {
      const [heroRes, tilesRes, projRes] = await Promise.all([
        supabase
          .from("site_settings")
          .select("value")
          .eq("key", "hero_bg")
          .maybeSingle(),
        supabase
          .from("site_settings")
          .select("value")
          .eq("key", "collection_tiles")
          .maybeSingle(),
        supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: true }),
      ]);

      if (heroRes.data?.value) {
        initialHeroBg = normalizeHeroBg(
          heroRes.data.value as Partial<HeroBackgroundSettings>
        );
      }
      if (Array.isArray(tilesRes.data?.value) && tilesRes.data.value.length > 0) {
        initialTiles = tilesRes.data.value as CollectionTile[];
      }
      if (!projRes.error && projRes.data && projRes.data.length > 0) {
        initialProjects = projRes.data as ProjectItem[];
      }
    } catch {
      // Fallback to default on client
    }
  }

  return (
    <>
      {/* Subtle vintage film grain overlay (pure CSS) */}
      <div className="film-grain" aria-hidden="true" />

      <SiteHeader />

      <main id="konten-utama">
        {/* Full-screen scenic landscape hero */}
        <section className="hero-scenic" aria-label="Pemandangan Sawah Interior">
          <HeroBackdrop initialHeroBg={initialHeroBg} />

          <div className="container hero-scenic-content">
            <h1 className="sr-only">Sawah Interior</h1>
            <img
              src="/images/logo.webp"
              alt="Sawah Interior — Custom Interior & Furniture"
              className="hero-center-logo"
              width={520}
              height={160}
              fetchPriority="high"
              decoding="async"
            />
            <p className="hero-tagline">
              CUSTOM LIGHTING &amp; FURNITURE. NATURAL MATERIALS.
              <br />
              TIMELESS DESIGN.
            </p>
          </div>
        </section>

        {/* Scroll down -> Lighting & Object Collection */}
        <CatalogSection initialTiles={initialTiles} />

        {/* Collaboration + More Custom + Our Project (EN default / ID / RU) */}
        <HomeSections initialProjects={initialProjects} />
      </main>

      <SiteFooter />
    </>
  );
}
