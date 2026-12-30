import { CatalogSection } from "@/components/CatalogSection";
import { ContactForm } from "@/components/ContactForm";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  const year = new Date().getFullYear();

  return (
    <>
      {/* Subtle vintage film grain overlay (pure CSS) */}
      <div className="film-grain" aria-hidden="true" />

      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>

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
            <p className="hero-kicker">Toko &amp; Workshop &middot; Kerobokan, Bali</p>
            <h1>Sawah Interior</h1>
            <p className="hero-scenic-lead">
              <em>Furniture custom, aksesoris interior, dan lampu hias</em> —
              dirangkai dari kayu, kain, rotan, dan benang untuk setiap ruang
              hunian maupun komersial.
            </p>
            <div className="hero-actions hero-actions-center">
              <a href="#kategori" className="btn btn-light">
                Jelajahi Kategori
              </a>
              <a href="/project" className="btn btn-outline-light">
                Our Project
              </a>
            </div>
          </div>

          <a href="#kategori" className="scroll-cue" aria-label="Gulir ke Our Category">
            <span>Gulir ke bawah</span>
            <span className="scroll-arrow" aria-hidden="true">
              &darr;
            </span>
          </a>
        </section>

        {/* Scroll down -> Our Category & Koleksi */}
        <CatalogSection />

        {/* Tentang */}
        <section id="tentang" className="section section-tinted section-archival">
          <div className="container about-grid">
            <div className="about-copy">
              <p className="eyebrow">Bagian III &middot; Cerita Kami</p>
              <h2>Dibuat sesuai desain, ukuran, dan jiwa setiap ruang.</h2>
              <p>
                <strong>Sawah Interior</strong> bergerak di bidang pembuatan
                furniture custom, aksesoris interior, dan lampu hias dengan
                pilihan material seperti kayu, kain, rotan, rotan sintetis,
                benang, dan lainnya.
              </p>
              <p>
                Berlokasi di Kerobokan Kelod, Badung, Bali, kami memiliki toko
                sekaligus workshop untuk mengerjakan setiap pesanan custom—baik
                untuk hunian pribadi maupun kebutuhan komersial seperti villa,
                kafe, dan hotel.
              </p>
            </div>

            <div className="about-aside">
              <figure className="about-photo-frame">
                <img
                  src="/images/hero.jpg"
                  alt="Sudut ruang tamu lawas Sawah Interior dengan kursi rotan kayu jati dan meja kopi krem"
                  width={1280}
                  height={720}
                  loading="lazy"
                />
                <figcaption>Ruang Pamer &middot; Arsip Sawah Interior</figcaption>
              </figure>
              <dl className="about-stats">
                <div>
                  <dt>Ragam Material</dt>
                  <dd>
                    Kayu, kain, rotan alami, rotan sintetis, benang, dan
                    material pilihan lainnya.
                  </dd>
                </div>
                <div>
                  <dt>Hunian &amp; Komersial</dt>
                  <dd>
                    Melayani pembuatan sesuai desain dan ukuran untuk rumah,
                    villa, kafe, maupun hotel.
                  </dd>
                </div>
                <div>
                  <dt>Toko &amp; Workshop</dt>
                  <dd>
                    Seluruh proses pengerjaan dilakukan langsung di workshop
                    kami di Kerobokan, Bali.
                  </dd>
                </div>
              </dl>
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
