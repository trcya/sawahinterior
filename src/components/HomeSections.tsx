"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEFAULT_PROJECTS,
  STORAGE_KEY_PROJECTS,
  type ProjectItem,
} from "@/data/projects";
import { supabase } from "@/lib/supabase";
import { useLang } from "./LanguageProvider";
import { ScrollReveal } from "./ScrollReveal";
import { WhatsAppIcon } from "./WhatsAppIcon";

const COPY = {
  en: {
    collabEyebrow: "INTERIOR DESIGNER COLLABORATION",
    collabTitle: "Collaborating With Interior Designers",
    collabDesc:
      "Sawah Interior welcomes collaborations with interior designers, architects, and design studios for custom lighting, furniture, and bespoke interior pieces.",
    points: [
      "Custom Production Support",
      "Flexible to Your Design",
      "On Time & High Quality",
    ],
    collabBtn: "Start Collaboration",
    waText:
      "Hello Sawah Interior, I would like to discuss an interior design collaboration.",
    moreEyebrow: "MORE CUSTOM",
    moreTitle: "Other Custom Services",
    moreDesc:
      "Bring custom lighting and furniture to life tailored to your space.",
    moreBtn: "Custom Consultation →",
    services: [
      "Custom Lighting",
      "Custom Furniture",
      "Custom Mirror",
      "Custom Wall Decor",
      "Custom Lampshade",
      "Custom Design",
    ],
    projectTitle: "Our Project",
    visitEyebrow: "VISIT OUR WORKSHOP · EST. 2005",
    visitTitle: "Visit Our Showroom & Workshop in Bali",
    visitDesc:
      "See our materials in person and discuss your custom dimensions, finishing, and design directly with our workshop team.",
    visitAddress: "Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali",
    visitHours: "Monday – Sunday, 09:00 – 18:00 WITA",
    visitMaps: "Open Google Maps →",
    visitWa: "Chat via WhatsApp",
  },
  id: {
    collabEyebrow: "INTERIOR DESIGNER COLLABORATION",
    collabTitle: "Berkolaborasi Bersama Desainer Interior",
    collabDesc:
      "Sawah Interior terbuka untuk kerja sama dalam penyediaan lighting, furniture, dan produk custom lainnya untuk berbagai kebutuhan proyek interior.",
    points: [
      "Dukungan Produksi Custom",
      "Fleksibel Sesuai Desain",
      "Tepat Waktu & Berkualitas",
    ],
    collabBtn: "Jalin Kerjasama",
    waText:
      "Halo Sawah Interior, saya ingin menjalin kerjasama proyek interior.",
    moreEyebrow: "MORE CUSTOM",
    moreTitle: "Layanan Custom Lainnya",
    moreDesc:
      "Wujudkan pencahayaan dan furniture sesuai kebutuhan ruang Anda.",
    moreBtn: "Konsultasi Custom →",
    services: [
      "Custom Lighting",
      "Custom Furniture",
      "Custom Mirror",
      "Custom Wall Decor",
      "Custom Lampshade",
      "Custom Design",
    ],
    projectTitle: "Our Project",
    visitEyebrow: "KUNJUNGI WORKSHOP KAMI · EST. 2005",
    visitTitle: "Kunjungi Toko & Workshop Kami di Bali",
    visitDesc:
      "Lihat langsung pilihan material kami dan diskusikan desain, ukuran, serta finishing custom bersama tim workshop kami.",
    visitAddress: "Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali",
    visitHours: "Senin – Minggu, 09.00 – 18.00 WITA",
    visitMaps: "Buka Google Maps →",
    visitWa: "Chat via WhatsApp",
  },
  ru: {
    collabEyebrow: "СОТРУДНИЧЕСТВО С ДИЗАЙНЕРАМИ",
    collabTitle: "Сотрудничество с дизайнерами интерьеров",
    collabDesc:
      "Sawah Interior открыт к партнёрству с дизайнерами, архитекторами и студиями по изготовлению освещения, мебели и изделий на заказ.",
    points: [
      "Поддержка индивидуального производства",
      "Гибкость под ваш проект",
      "Точные сроки и высокое качество",
    ],
    collabBtn: "Начать сотрудничество",
    waText:
      "Здравствуйте, Sawah Interior, хотел(а) бы обсудить сотрудничество по интерьерному проекту.",
    moreEyebrow: "НА ЗАКАЗ",
    moreTitle: "Другие услуги на заказ",
    moreDesc:
      "Создаём освещение и мебель, идеально подходящие под характер вашего пространства.",
    moreBtn: "Консультация →",
    services: [
      "Свет на заказ",
      "Мебель на заказ",
      "Зеркала на заказ",
      "Декор стен",
      "Абажуры на заказ",
      "Индивидуальный дизайн",
    ],
    projectTitle: "Наши проекты",
    visitEyebrow: "НАША МАСТЕРСКАЯ · С 2005 ГОДА",
    visitTitle: "Посетите наш шоурум и мастерскую на Бали",
    visitDesc:
      "Оцените материалы вживую и обсудите размеры, отделку и индивидуальный дизайн напрямую с нашими мастерами.",
    visitAddress: "Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali",
    visitHours: "Пн – Вс, 09:00 – 18:00 WITA",
    visitMaps: "Открыть Google Maps →",
    visitWa: "Написать в WhatsApp",
  },
};

interface HomeSectionsProps {
  initialProjects?: ProjectItem[];
}

export function HomeSections({ initialProjects }: HomeSectionsProps) {
  const { lang } = useLang();
  const t = COPY[lang];
  const [projects, setProjects] = useState<ProjectItem[]>(
    initialProjects && initialProjects.length > 0 ? initialProjects : DEFAULT_PROJECTS
  );

  useEffect(() => {
    let active = true;
    async function load() {
      if (supabase) {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: true });
        if (!active) return;
        if (!error && data && data.length > 0) {
          setProjects(data as ProjectItem[]);
          return;
        }
      }
      if (initialProjects && initialProjects.length > 0) return;
      try {
        const saved = localStorage.getItem(STORAGE_KEY_PROJECTS);
        if (saved && active) {
          const parsed = JSON.parse(saved) as ProjectItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProjects(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [initialProjects]);

  return (
    <>
      {/* Band 1: Interior Designer Collaboration */}
      <section id="tentang" className="section section-tinted">
        <ScrollReveal className="container home-collab-grid">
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
            <p className="eyebrow">{t.collabEyebrow}</p>
            <h2>{t.collabTitle}</h2>
            <p>{t.collabDesc}</p>
          </div>

          <div className="home-collab-points">
            <ul>
              <li>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <span>{t.points[0]}</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="m12 2 9 4.5-9 4.5L3 6.5 12 2z" />
                  <path d="m3 12 9 4.5 9-4.5" />
                  <path d="m3 17.5 9 4.5 9-4.5" />
                </svg>
                <span>{t.points[1]}</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />
                </svg>
                <span>{t.points[2]}</span>
              </li>
            </ul>

            <a
              href={`https://wa.me/6281236281209?text=${encodeURIComponent(t.waText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
            >
              <WhatsAppIcon />
              <span>{t.collabBtn}</span>
            </a>
          </div>
        </ScrollReveal>
      </section>

      {/* Band 2: More Custom */}
      <section className="section">
        <ScrollReveal delayMs={80} className="container home-more-custom">
          <div className="home-more-head">
            <p className="eyebrow">{t.moreEyebrow}</p>
            <h2>{t.moreTitle}</h2>
            <p>{t.moreDesc}</p>
            <Link href="/custom" className="btn btn-ghost">
              {t.moreBtn}
            </Link>
          </div>

          <div className="home-more-icons">
            <Link href="/custom" className="home-more-item">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M8 4h8l3 8H5l3-8zM12 12v8M9 20h6" />
              </svg>
              <span>{t.services[0]}</span>
            </Link>
            <Link href="/custom" className="home-more-item">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M5 11V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5M4 11h16v5H4v-5zM6 16v4M18 16v4" />
              </svg>
              <span>{t.services[1]}</span>
            </Link>
            <Link href="/custom" className="home-more-item">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="6" />
              </svg>
              <span>{t.services[2]}</span>
            </Link>
            <Link href="/custom" className="home-more-item">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="9" cy="10" r="4" />
                <circle cx="16.5" cy="8.5" r="2.5" />
                <circle cx="15" cy="16" r="3" />
              </svg>
              <span>{t.services[3]}</span>
            </Link>
            <Link href="/custom" className="home-more-item">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M4 16a8 8 0 0 1 16 0H4zM12 4v4" />
              </svg>
              <span>{t.services[4]}</span>
            </Link>
            <Link href="/custom" className="home-more-item">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
              </svg>
              <span>{t.services[5]}</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* Band 3: Our Project */}
      <section className="section section-tinted">
        <div className="container">
          <ScrollReveal className="custom-head-center">
            <h2 style={{ marginBottom: "2rem" }}>{t.projectTitle}</h2>
          </ScrollReveal>

          <div className="home-project-strip">
            {projects.slice(0, 5).map((proj, idx) => (
              <ScrollReveal key={proj.id} delayMs={idx * 70}>
                <Link href="/project" className="home-project-tile">
                  <img
                    src={proj.image || "/images/hero.jpg"}
                    alt={proj.alt || proj.title}
                    width={360}
                    height={360}
                    loading="lazy"
                  />
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Visit Our Workshop */}
      <section className="section">
        <ScrollReveal className="container custom-cta-grid">
          <div className="custom-cta-media">
            <img
              src="/images/sawah-now.webp"
              alt="Toko & Workshop Sawah Interior Kerobokan, Bali"
              width={720}
              height={480}
              loading="lazy"
            />
          </div>

          <div>
            <p className="eyebrow">{t.visitEyebrow}</p>
            <h2>{t.visitTitle}</h2>
            <p>{t.visitDesc}</p>
            <ul className="contact-list" style={{ marginBottom: "1.5rem" }}>
              <li>
                <strong>{lang === "ru" ? "Адрес:" : lang === "id" ? "Alamat:" : "Address:"}</strong>{" "}
                {t.visitAddress}
              </li>
              <li>
                <strong>{lang === "ru" ? "Часы работы:" : lang === "id" ? "Jam Buka:" : "Hours:"}</strong>{" "}
                {t.visitHours}
              </li>
            </ul>
            <div className="hero-actions">
              <a
                href={`https://wa.me/6281236281209?text=${encodeURIComponent(t.waText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
              >
                <WhatsAppIcon />
                <span>{t.visitWa}</span>
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Jl.+Raya+Kedampang+No.+80,+Kerobokan+Kelod,+Badung,+Bali"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
              >
                {t.visitMaps}
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
