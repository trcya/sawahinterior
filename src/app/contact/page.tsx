import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export const metadata: Metadata = {
  title: "Contact — Sawah Interior | Bali",
  description:
    "Hubungi toko & workshop Sawah Interior di Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali untuk konsultasi furniture custom, aksesoris interior, dan lampu hias.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="section section-tinted">
          <div className="container">
            <p className="eyebrow">CONTACT &middot; KEROBOKAN, BALI</p>
            <h1 style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.6rem)" }}>
              Mari Berbincang Tentang Ruang Anda
            </h1>
            <p className="custom-hero-lead" style={{ marginBottom: 0 }}>
              Kunjungi toko sekaligus workshop kami di Bali atau hubungi tim
              kami untuk konsultasi desain, ukuran, dan material custom.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container contact-grid">
            <div>
              <h2>Toko &amp; Workshop</h2>
              <p>
                Kami melayani pembuatan furniture custom, aksesoris interior,
                dan lampu hias untuk hunian pribadi maupun kebutuhan komersial.
              </p>

              <ul className="contact-list">
                <li>
                  <strong>Alamat:</strong> Jl. Raya Kedampang No. 80, Kerobokan
                  Kelod, Badung, Bali
                </li>
                <li>
                  <strong>WhatsApp:</strong> +62 812-3628-1209
                </li>
                <li>
                  <strong>Email:</strong> sawahinterior01@gmail.com
                </li>
                <li>
                  <strong>Jam Buka:</strong> Senin–Minggu, 09.00–18.00 WITA
                </li>
              </ul>

              <div style={{ marginTop: "1.5rem" }}>
                <a
                  href="https://wa.me/6281236281209?text=Halo%20Sawah%20Interior%2C%20saya%20ingin%20berkonsultasi%20mengenai%20produk%20custom."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon />
                  <span>Chat via WhatsApp</span>
                </a>
              </div>

              <div className="contact-map">
                <iframe
                  title="Lokasi Sawah Interior Bali"
                  src="https://www.google.com/maps?q=Jl.%20Raya%20Kedampang%20No.%2080,%20Kerobokan%20Kelod,%20Badung,%20Bali&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <ContactForm />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
