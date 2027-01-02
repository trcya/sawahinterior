import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "More Custom — Sawah Interior | Bali",
  description:
    "Layanan custom lighting, furniture, mirror, wall decor, lampshade, dan desain sesuai kebutuhan ruang Anda di Sawah Interior, Bali.",
};

const WA_LINK =
  "https://wa.me/6281236281209?text=Halo%20Sawah%20Interior%2C%20saya%20ingin%20berkonsultasi%20mengenai%20layanan%20custom.";

const SERVICES = [
  {
    title: "Custom Lighting",
    desc: "Pembuatan lampu sesuai desain, ukuran, dan material pilihan Anda.",
    image: "/images/lamp-pendant.jpg",
  },
  {
    title: "Custom Furniture",
    desc: "Meja, kursi, cabinet, dan furniture lainnya sesuai kebutuhan ruang.",
    image: "/images/chair.jpg",
  },
  {
    title: "Custom Mirror",
    desc: "Cermin dengan desain, ukuran, dan finishing sesuai keinginan.",
    image: "/images/cabinet.jpg",
  },
  {
    title: "Custom Wall Decor",
    desc: "Dekorasi dinding dengan berbagai bentuk, material, dan ukuran.",
    image: "/images/hero.jpg",
  },
  {
    title: "Custom Lampshade",
    desc: "Kap lampu (lampshade) dengan pilihan bentuk, material, dan ukuran khusus.",
    image: "/images/decor.jpg",
  },
  {
    title: "Custom Design",
    desc: "Bebas berkonsultasi untuk mengembangkan desain sesuai gaya dan fungsi ruang.",
    image: "/images/table.jpg",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Konsultasi",
    desc: "Diskusi kebutuhan, ide, dan referensi.",
  },
  {
    num: "02",
    title: "Penawaran & Desain",
    desc: "Estimasi biaya dan pengembangan desain.",
  },
  {
    num: "03",
    title: "Produksi",
    desc: "Pengerjaan oleh tim berpengalaman.",
  },
  {
    num: "04",
    title: "Quality Check",
    desc: "Pengecekan kualitas sebelum pengiriman.",
  },
  {
    num: "05",
    title: "Pengiriman & Instalasi",
    desc: "Produk dikirim dan dipastikan terpasang dengan baik.",
  },
];

const FLEX_ITEMS = [
  { title: "Material", desc: "Pilih material sesuai konsep ruang." },
  { title: "Ukuran", desc: "Tentukan ukuran yang paling ideal." },
  { title: "Finishing", desc: "Sesuaikan warna dan tekstur akhir." },
  { title: "Desain", desc: "Buat desain khusus sesuai keinginan Anda." },
];

export default function CustomPage() {
  const year = new Date().getFullYear();

  return (
    <>
      <SiteHeader />

      <main>
        {/* 1. Simple Hero */}
        <section className="custom-hero">
          <div className="container custom-hero-grid">
            <div>
              <p className="eyebrow">MORE CUSTOM</p>
              <h1>Layanan Custom Sesuai Kebutuhan Anda</h1>
              <p className="custom-hero-lead">
                Wujudkan pencahayaan dan furniture impian dengan desain, ukuran,
                material, dan finishing yang dapat disesuaikan.
              </p>
              <a
                href={WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Konsultasi Custom &nearr;
              </a>
            </div>
            <div className="custom-hero-media">
              <img
                src="/images/lamp-pendant.jpg"
                alt="Lampu gantung custom Sawah Interior"
                width={720}
                height={540}
              />
            </div>
          </div>
        </section>

        {/* 2. Apa yang Bisa Anda Custom? */}
        <section className="section">
          <div className="container">
            <div className="custom-head-center">
              <p className="eyebrow">LAYANAN CUSTOM KAMI</p>
              <h2>Apa yang Bisa Anda Custom?</h2>
            </div>

            <div className="custom-service-grid">
              {SERVICES.map((item) => (
                <article key={item.title} className="custom-service-card">
                  <div className="custom-service-media">
                    <img
                      src={item.image}
                      alt={item.title}
                      width={480}
                      height={360}
                      loading="lazy"
                    />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Alur Pemesanan Custom */}
        <section className="section section-tinted">
          <div className="container">
            <div className="custom-head-center">
              <p className="eyebrow">PROSES CUSTOM</p>
              <h2>Alur Pemesanan Custom</h2>
            </div>

            <ol className="custom-steps">
              {STEPS.map((step) => (
                <li key={step.num} className="custom-step">
                  <span className="custom-step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Sesuaikan dengan Kebutuhan */}
        <section className="section">
          <div className="container">
            <div className="custom-flex-box">
              <div className="custom-flex-head">
                <p className="eyebrow">FLEKSIBILITAS CUSTOM</p>
                <h2>Sesuaikan dengan Kebutuhan</h2>
              </div>

              <div className="custom-flex-grid">
                {FLEX_ITEMS.map((item) => (
                  <div key={item.title} className="custom-flex-item">
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Bottom CTA */}
        <section className="section section-tinted">
          <div className="container custom-cta-grid">
            <div className="custom-cta-media">
              <img
                src="/images/table.jpg"
                alt="Ruang makan custom Sawah Interior"
                width={720}
                height={500}
                loading="lazy"
              />
            </div>
            <div>
              <p className="eyebrow">WUJUDKAN IDE ANDA</p>
              <h2>Mari Diskusikan Kebutuhan Custom Anda</h2>
              <p>
                Tim kami siap membantu menghadirkan solusi pencahayaan dan
                furniture yang sesuai dengan karakter dan kebutuhan ruang Anda.
              </p>
              <a
                href={WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Konsultasi Sekarang &nearr;
              </a>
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
            &copy; {year} Sawah Interior &middot; Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali.
          </p>
        </div>
      </footer>
    </>
  );
}
