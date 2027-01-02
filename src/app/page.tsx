import { CatalogSection } from "@/components/CatalogSection";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { HomeSections } from "@/components/HomeSections";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  normalizeHeroBg,
  type HeroBackgroundSettings,
} from "@/data/siteSettings";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialHeroBg: HeroBackgroundSettings | undefined;
  if (supabase) {
    try {
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "hero_bg")
        .maybeSingle();
      if (data?.value) {
        initialHeroBg = normalizeHeroBg(
          data.value as Partial<HeroBackgroundSettings>
        );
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
            />
            <p className="hero-tagline">
              CUSTOM LIGHTING &amp; FURNITURE. NATURAL MATERIALS.
              <br />
              TIMELESS DESIGN.
            </p>
          </div>
        </section>

        {/* Scroll down -> Lighting & Object Collection */}
        <CatalogSection />

        {/* Collaboration + More Custom + Our Project (EN default / ID / RU) */}
        <HomeSections />
      </main>

      <SiteFooter />
    </>
  );
}
