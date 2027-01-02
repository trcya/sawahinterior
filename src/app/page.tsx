import { CatalogSection } from "@/components/CatalogSection";
import { ContactForm } from "@/components/ContactForm";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <>
      {/* Subtle vintage film grain overlay (pure CSS) */}
      <div className="film-grain" aria-hidden="true" />

      <SiteHeader />

      <main id="konten-utama">
        {/* Full-screen scenic landscape video hero */}
        <section className="hero-scenic" aria-label="Pemandangan Sawah Interior">
          {/* Animated vintage scenic backdrop (acts as poster & smooth motion fallback) */}
          <div
            className="hero-scenic-fallback"
            style={{ backgroundImage: "url('/images/sawah-scenic.jpg')" }}
            aria-hidden="true"
          />

          {/* Native looping scenic video — taruh file MP4 di public/videos/scenic.mp4 */}
          <video
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/sawah-scenic.jpg"
            aria-hidden="true"
          >
            <source src="/videos/scenic.mp4" type="video/mp4" />
          </video>

          <div className="hero-scenic-veil" aria-hidden="true" />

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

        {/* Band 1: Interior Designer Collaboration */}
        <section id="tentang" className="section section-tinted">
          <div className="container home-collab-grid">
            <div className="home-collab-media">
              <img
                src="/images/hero.jpg"
                alt="Material dan desain kolaborasi Sawah Interior"
                width={640}
                height={460}
                loading="lazy"
              />
            </div>

            <div className="home-collab-copy">
              <p className="eyebrow">INTERIOR DESIGNER COLLABORATION</p>
              <h2>Berkolaborasi Bersama Desainer Interior</h2>
              <p>
                Sawah Interior terbuka untuk kerja sama dalam penyediaan
                lighting, furniture, dan produk custom lainnya untuk berbagai
                kebutuhan proyek interior.
              </p>
            </div>

            <div className="home-collab-points">
              <ul>
                <li>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Dukungan Produksi Custom</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="m12 2 9 4.5-9 4.5L3 6.5 12 2z" />
                    <path d="m3 12 9 4.5 9-4.5" />
                    <path d="m3 17.5 9 4.5 9-4.5" />
                  </svg>
                  <span>Fleksibel Sesuai Desain</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />
                  </svg>
                  <span>Tepat Waktu &amp; Berkualitas</span>
                </li>
              </ul>

              <a
                href="https://wa.me/6281236281209?text=Halo%20Sawah%20Interior%2C%20saya%20ingin%20menjalin%20kerjasama%20proyek%20interior."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Jalin Kerjasama &rarr;
              </a>
            </div>
          </div>
        </section>

        {/* Band 2: More Custom — Layanan Custom Lainnya */}
        <section className="section">
          <div className="container home-more-custom">
            <div className="home-more-head">
              <p className="eyebrow">MORE CUSTOM</p>
              <h2>Layanan Custom Lainnya</h2>
              <p>
                Wujudkan pencahayaan dan furniture sesuai kebutuhan ruang Anda.
              </p>
              <a href="/custom" className="btn btn-ghost">
                Konsultasi Custom &rarr;
              </a>
            </div>

            <div className="home-more-icons">
              <a href="/custom" className="home-more-item">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M8 4h8l3 8H5l3-8zM12 12v8M9 20h6" />
                </svg>
                <span>Custom Lighting</span>
              </a>
              <a href="/custom" className="home-more-item">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M5 11V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M4 11h16v5H4v-5zM6 16v4M18 16v4" />
                </svg>
                <span>Custom Furniture</span>
              </a>
              <a href="/custom" className="home-more-item">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" />
                  <circle cx="12" cy="12" r="6" />
                </svg>
              <span>Custom Mirror</span>
              </a>
              <a href="/custom" className="home-more-item">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <circle cx="9" cy="10" r="4" />
                  <circle cx="16.5" cy="8.5" r="2.5" />
                  <circle cx="15" cy="16" r="3" />
                </svg>
                <span>Custom Wall Decor</span>
              </a>
              <a href="/custom" className="home-more-item">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M4 16a8 8 0 0 1 16 0H4zM12 4v4" />
                </svg>
                <span>Custom Lampshade</span>
              </a>
              <a href="/custom" className="home-more-item">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                </svg>
                <span>Custom Design</span>
              </a>
            </div>
          </div>
        </section>

        {/* Band 3: Our Project (5-column gallery strip) */}
        <section className="section section-tinted">
          <div className="container">
            <div className="custom-head-center" style={{ marginBottom: "2rem" }}>
              <h2>Our Project</h2>
            </div>

            <div className="home-project-strip">
              {[
                { src: "/images/hero.jpg", alt: "Proyek Villa Uma Canggu" },
                { src: "/images/table.jpg", alt: "Proyek Kafe Padi Kerobokan" },
                { src: "/images/sofa.jpg", alt: "Proyek Rumah Senja Ubud" },
                { src: "/images/lamp-pendant.jpg", alt: "Proyek Resto Langit Seminyak" },
                { src: "/images/chair.jpg", alt: "Proyek Custom Chair Bali" },
              ].map((proj, idx) => (
                <a key={idx} href="/project" className="home-project-tile">
                  <img
                    src={proj.src}
                    alt={proj.alt}
                    width={360}
                    height={360}
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Kontak */}
        <section id="kontak" className="section">
          <div className="container contact-grid">
            <div>
              <p className="eyebrow">Bagian IV &middot; Kunjungi &amp; Konsultasi</p>
              <h2>Mari berbincang tentang ruang Anda.</h2>
              <p>
                Butuh rekomendasi ukuran atau ingin memesan mebel kustom? Kirim
                pesan melalui formulir atau kunjungi ruang pamer kami.
              </p>
              <ul className="contact-list">
                <li>
                  <strong>Toko &amp; Workshop:</strong> Jl. Raya Kedampang No.
                  80, Kerobokan Kelod, Badung, Bali
                </li>
                <li>
                  <strong>Jam Buka:</strong> Setiap hari, sesuai jam operasional
                  workshop
                </li>
                <li>
                  <strong>WhatsApp:</strong>{" "}
                  <a
                    href="https://wa.me/6281236281209"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-btn"
                  >
                    +62 812-3628-1209
                  </a>
                </li>
                <li>
                  <strong>Email:</strong> halo@sawahinterior.id
                </li>
              </ul>
            </div>

            <ContactForm />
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
            &copy; {year} Sawah Interior &middot; Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali.
          </p>
        </div>
      </footer>
    </>
  );
}
