"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [status, setStatus] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus("Mohon lengkapi semua kolom sebelum mengirim pesan.");
      return;
    }
    const nama = new FormData(form).get("nama")?.toString().trim() || "";
    setStatus(
      `Terima kasih, ${nama}. Pesan Anda sudah kami terima (demo statis).`
    );
    form.reset();
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="nama">Nama lengkap</label>
        <input
          type="text"
          id="nama"
          name="nama"
          required
          placeholder="Contoh: Rania Putri"
        />
      </div>
      <div className="field">
        <label htmlFor="email">Email atau WhatsApp</label>
        <input
          type="text"
          id="email"
          name="email"
          required
          placeholder="nama@email.com atau 0812…"
        />
      </div>
      <div className="field">
        <label htmlFor="pesan">Pesan atau produk yang diminati</label>
        <textarea
          id="pesan"
          name="pesan"
          rows={4}
          required
          placeholder="Ceritakan mebel atau ukuran yang Anda butuhkan…"
        />
      </div>
      <button type="submit" className="btn btn-primary">
        Kirim Pesan
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
