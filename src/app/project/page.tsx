import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Our Project — Sawah Interior | Bali",
  description:
    "Portfolio proyek custom furniture, aksesoris interior, dan lampu hias Sawah Interior untuk villa, kafe, hotel, dan hunian pribadi di Bali.",
};

const PROJECTS = [
  {
    id: "villa-uma-canggu",
    roman: "I",
    title: "Villa Uma — Canggu",
    type: "Private Villa · Commercial",
    scope: "Custom lounge chairs, rattan pendant lamps & teak coffee tables",
    year: "2026",
    image: "/images/hero.jpg",
    alt: "Proyek interior Villa Uma Canggu oleh Sawah Interior",
  },
  {
    id: "kafe-padi-kerobokan",
    roman: "II",
    title: "Kafe Padi — Kerobokan",
    type: "Café & Dining",
    scope: "Recycled teak dining tables, custom woven seating & ambient lighting",
    year: "2025",
    image: "/images/table.jpg",
    alt: "Proyek meja makan Kafe Padi Kerobokan oleh Sawah Interior",
  },
  {
    id: "guesthouse-ubud",
    roman: "III",
    title: "Rumah Senja — Ubud",
    type: "Boutique Guesthouse",
    scope: "Low-profile linen sofas, rattan credenzas & bedside ceramic lamps",
    year: "2025",
    image: "/images/sofa.jpg",
    alt: "Proyek ruang tamu Rumah Senja Ubud oleh Sawah Interior",
  },
  {
    id: "lighting-seminyak",
    roman: "IV",
    title: "Resto Langit — Seminyak",
    type: "Hospitality · Lighting",
    scope: "Custom hand-woven rattan & synthetic rattan pendant lighting series",
    year: "2026",
    image: "/images/lamp-pendant.jpg",
    alt: "Proyek lampu gantung Resto Langit Seminyak oleh Sawah Interior",
  },
];

export default function ProjectPage() {
  const year = new Date().getFullYear();

  return (
    <>
      <div className="film-grain" aria-hidden="true" />
      <SiteHeader />

      <main>
        <section className="section section-tinted section-archival">
          <div className="container">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Our Project</span>
            </nav>

            <div className="archival-head" style={{ textAlign: "left", marginLeft: 0 }}>
              <p className="eyebrow">Portfolio &middot; Kerobokan, Bali</p>
              <h1 style={{ fontSize: "clamp(2.6rem, 5vw, 4.2rem)" }}>Our Project</h1>
              <p className="archival-sub">
                Selected custom furniture, interior accessories, and decorative lighting crafted for homes, villas, cafés, and boutique spaces.
              </p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="project-grid">
              {PROJECTS.map((project) => (
                <article key={project.id} className="project-card">
                  <div className="project-media">
                    <img
                      src={project.image}
                      alt={project.alt}
                      width={800}
                      height={560}
                      loading="lazy"
                    />
                  </div>
                  <div className="project-body">
                    <p className="card-meta">
                      No. {project.roman} &middot; {project.type} &middot; {project.year}
                    </p>
                    <h2>{project.title}</h2>
                    <p>{project.scope}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="project-cta">
              <div>
                <p className="eyebrow">Custom Project Inquiry</p>
                <h2>Have a space in mind?</h2>
                <p>
                  Discuss your custom design, dimensions, and material choices directly with our workshop in Kerobokan, Bali.
                </p>
              </div>
              <a
                href="https://wa.me/6281236281209?text=Hello%20Sawah%20Interior%2C%20I%20would%20like%20to%20discuss%20a%20custom%20interior%20project."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Consult via WhatsApp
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
