import { CatalogSection } from "@/components/CatalogSection";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { HomeSections } from "@/components/HomeSections";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <>
      {/* Subtle vintage film grain overlay (pure CSS) */}
      <div className="film-grain" aria-hidden="true" />

      <SiteHeader />

      <main id="konten-utama">
        {/* Full-screen scenic landscape hero */}
        <section className="hero-scenic" aria-label="Pemandangan Sawah Interior">
          <HeroBackdrop />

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
