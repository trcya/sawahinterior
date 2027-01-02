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

function StepIcon({ index }: { index: number }) {
  const props = {
    viewBox: "0 0 24 24",
    width: 22,
    height: 22,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (index === 0) {
    // Konsultasi: chat bubble
    return (
      <svg {...props}>
        <path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L3 21l1.5-5.5A8.5 8.5 0 1 1 21 12z" />
        <path d="M8 12h.01M12 12h.01M16 12h.01" />
      </svg>
    );
  }
  if (index === 1) {
    // Penawaran & Desain: document
    return (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    );
  }
  if (index === 2) {
    // Produksi: gear
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </svg>
    );
  }
  if (index === 3) {
    // Quality Check: shield check
    return (
      <svg {...props}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  // Pengiriman & Instalasi: truck
  return (
    <svg {...props}>
      <rect x="1" y="3" width="15" height="13" />
      <path d="M16 8h4l3 3v5h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

function FlexIcon({ index }: { index: number }) {
  const props = {
    viewBox: "0 0 24 24",
    width: 20,
    height: 20,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (index === 0) {
    // Material: layers / weave
    return (
      <svg {...props}>
        <path d="m12 2 9 4.5-9 4.5L3 6.5 12 2z" />
        <path d="m3 12 9 4.5 9-4.5" />
        <path d="m3 17.5 9 4.5 9-4.5" />
      </svg>
    );
  }
  if (index === 1) {
    // Ukuran: ruler / dimensions
    return (
      <svg {...props}>
        <path d="M21 6H3v12h18V6z" />
        <path d="M7 6v4M11 6v3M15 6v4M19 6v3" />
      </svg>
    );
  }
  if (index === 2) {
    // Finishing: swatch / brush
    return (
      <svg {...props}>
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z" />
      </svg>
    );
  }
  // Desain: pencil
  return (
    <svg {...props}>
      <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  );
}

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
                Konsultasi Custom &#8599;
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
              {STEPS.map((step, idx) => (
                <li key={step.num} className="custom-step">
                  <span className="custom-step-icon">
                    <StepIcon index={idx} />
                  </span>
                  <span className="custom-step-label">{step.num}</span>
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
                {FLEX_ITEMS.map((item, idx) => (
                  <div key={item.title} className="custom-flex-item">
                    <span className="custom-flex-icon">
                      <FlexIcon index={idx} />
                    </span>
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
                Hubungi via WhatsApp &#8599;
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
