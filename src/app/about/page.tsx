import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export const metadata: Metadata = {
  title: "About — Sawah Interior | Est. 2005 · Bali",
  description:
    "Berdiri sejak 2005 di Kerobokan, Bali. Sawah Interior adalah studio lighting dan custom interior yang menghadirkan produk dengan desain timeless, fungsional, dan sesuai karakter ruang.",
};

const WA_COLLAB =
  "https://wa.me/6281236281209?text=Halo%20Sawah%20Interior%2C%20saya%20tertarik%20untuk%20menjalin%20kerjasama%20proyek%20interior.";

function ValueIcon({ index }: { index: number }) {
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
    // Desain Timeless: lamp shade
    return (
      <svg {...props}>
        <path d="M8 4h8l3 8H5l3-8z" />
        <path d="M12 12v8M9 20h6" />
      </svg>
    );
  }
  if (index === 1) {
    // Material Pilihan: layers
    return (
      <svg {...props}>
        <path d="m12 2 9 4.5-9 4.5L3 6.5 12 2z" />
        <path d="m3 12 9 4.5 9-4.5" />
        <path d="m3 17.5 9 4.5 9-4.5" />
      </svg>
    );
  }
  if (index === 2) {
    // Layanan Custom: tools
    return (
      <svg {...props}>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }
  // Kualitas Terjaga: badge check
  return (
    <svg {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function PartnerIcon({ index }: { index: number }) {
  const props = {
    viewBox: "0 0 24 24",
    width: 18,
    height: 18,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (index === 0) {
    return (
      <svg {...props}>
        <circle cx="9" cy="7" r="3" />
        <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
        <circle cx="17" cy="9" r="2" />
        <path d="M17 14c2.2 0 4 1.8 4 4" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 14h8" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg {...props}>
        <path d="m12 2 9 4.5-9 4.5L3 6.5 12 2z" />
        <path d="m3 12 9 4.5 9-4.5" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M4 15h16v3H4zM6 15a6 6 0 0 1 12 0" />
    </svg>
  );
}

function ProcessIcon({ index }: { index: number }) {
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
    return (
      <svg {...props}>
        <path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L3 21l1.5-5.5A8.5 8.5 0 1 1 21 12z" />
        <path d="M8 12h.01M12 12h.01M16 12h.01" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg {...props}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <rect x="1" y="3" width="15" height="13" />
      <path d="M16 8h4l3 3v5h-7V8z" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

const VALUES = [
  {
    title: "Desain Timeless",
    desc: "Tampilan yang selaras dengan berbagai gaya ruang.",
  },
  {
    title: "Material Pilihan",
    desc: "Perpaduan material berkualitas, tahan lama, dan sesuai kebutuhan.",
  },
  {
    title: "Layanan Custom",
    desc: "Fleksibel menyesuaikan desain, ukuran, dan spesifikasi proyek.",
  },
  {
    title: "Kualitas Terjaga",
    desc: "Pengerjaan detail dengan standar kualitas yang konsisten.",
  },
];

const PARTNERS = [
  "Interior Designer",
  "Architect",
  "Design Studio",
  "Contractor",
];

const PROCESS = [
  {
    title: "Konsultasi",
    desc: "Diskusi kebutuhan, konsep, dan detail proyek.",
  },
  {
    title: "Desain & Penawaran",
    desc: "Pengembangan desain, spesifikasi, dan estimasi biaya.",
  },
  {
    title: "Produksi",
    desc: "Pengerjaan sesuai desain dan timeline yang disepakati.",
  },
  {
    title: "Quality Check",
    desc: "Pemeriksaan kualitas, finishing, dan kesesuaian desain.",
  },
  {
    title: "Pengiriman & Instalasi",
    desc: "Pengemasan, pengiriman, serta instalasi (opsional).",
  },
];

export default function AboutPage() {
  const year = new Date().getFullYear();

  return (
    <>
      <SiteHeader />

      <main>
        {/* 1. Simple Hero with original 2005 workshop photo */}
        <section className="custom-hero">
          <div className="container custom-hero-grid">
            <div>
              <p className="eyebrow">ABOUT SAWAH INTERIOR &middot; EST. 2005</p>
              <h1>Tentang Sawah Interior</h1>
              <p className="custom-hero-lead">
                Berdiri sejak 2005, Sawah Interior adalah studio lighting dan
                custom interior yang menghadirkan produk dengan desain timeless,
                fungsional, dan sesuai karakter ruang.
              </p>
              <a href="#proses" className="btn btn-primary">
                Lihat Proses Kami &rarr;
              </a>
            </div>
            <figure className="custom-hero-media" style={{ margin: 0 }}>
              <img
                src="/images/sawah-now.webp"
                alt="Toko & Workshop Sawah Interior terbaru di Kerobokan, Bali"
                width={720}
                height={540}
              />
              <figcaption
                style={{
                  marginTop: "0.55rem",
                  fontSize: "0.8rem",
                  fontStyle: "italic",
                  color: "var(--ink-muted)",
                }}
              >
                Toko &amp; Workshop Sawah Interior Saat Ini &middot; Kerobokan, Bali
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Nilai Kami */}
        <section className="section">
          <div className="container">
            <div className="custom-head-center">
              <h2>Nilai Kami</h2>
              <p className="archival-sub">
                Prinsip yang selalu kami jaga dalam setiap proses desain dan produksi.
              </p>
            </div>

            <div className="about-values-grid">
              {VALUES.map((val, idx) => (
                <div key={val.title} className="about-value-item">
                  <span className="custom-flex-icon">
                    <ValueIcon index={idx} />
                  </span>
                  <h3>{val.title}</h3>
                  <p>{val.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Our Collaboration */}
        <section className="section section-tinted">
          <div className="container about-collab-grid">
            <div className="custom-cta-media">
              <img
                src="/images/hero.jpg"
                alt="Kolaborasi material & desain Sawah Interior"
                width={680}
                height={480}
                loading="lazy"
              />
            </div>

            <div>
              <p className="eyebrow">OUR COLLABORATION</p>
              <h2>Menerima Kerjasama Bersama Desainer Interior</h2>
              <p>
                Sawah Interior terbuka untuk kolaborasi dengan desainer
                interior, arsitek, dan studio desain dalam penyediaan lighting,
                furniture, dan produk custom lainnya untuk berbagai kebutuhan
                proyek.
              </p>
              <a
                href={WA_COLLAB}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <WhatsAppIcon />
                <span>Jalin Kerjasama</span>
              </a>
            </div>

            <ul className="about-partner-list" aria-label="Partner kolaborasi">
              {PARTNERS.map((partner, idx) => (
                <li key={partner}>
                  <span className="about-partner-icon">
                    <PartnerIcon index={idx} />
                  </span>
                  <span>{partner}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Proses Kami */}
        <section id="proses" className="section">
          <div className="container">
            <div className="custom-head-center">
              <h2>Proses Kami</h2>
              <p className="archival-sub">
                Alur kerja yang terstruktur untuk menghasilkan produk dengan kualitas terbaik.
              </p>
            </div>

            <ol className="custom-steps">
              {PROCESS.map((step, idx) => (
                <li key={step.title} className="custom-step">
                  <span className="custom-step-icon">
                    <ProcessIcon index={idx} />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 5. Craftsmanship in Every Detail + original 2005 photo */}
        <section className="section section-tinted">
          <div className="container custom-cta-grid">
            <figure className="custom-cta-media" style={{ margin: 0 }}>
              <img
                src="/images/sawah-2005.webp"
                alt="Arsip workshop pertama Sawah Interior di tepi sawah tahun 2005"
                width={720}
                height={480}
                loading="lazy"
              />
              <figcaption
                style={{
                  marginTop: "0.55rem",
                  fontSize: "0.8rem",
                  fontStyle: "italic",
                  color: "var(--ink-muted)",
                }}
              >
                Arsip Toko &amp; Workshop Pertama Sawah Interior &middot; Est. 2005
              </figcaption>
            </figure>
            <div>
              <h2>
                <em>Craftsmanship in Every Detail</em>
              </h2>
              <p>
                Perpaduan desain, material, dan keterampilan produksi yang
                menghasilkan produk bernilai estetis dan fungsional untuk setiap
                ruang.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
