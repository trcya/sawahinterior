"use client";

import Link from "next/link";
import { useState } from "react";
import { formatRupiah, type Product } from "@/data/products";
import { useLang } from "./LanguageProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const WHATSAPP_NUMBER = "6281236281209";

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { lang } = useLang();
  const isEn = lang === "en";

  const [selectedImage, setSelectedImage] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(1); // Default: Medium
  const [qty, setQty] = useState(1);
  const [addedNote, setAddedNote] = useState("");
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });

  const handleZoomMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoom({ active: true, x, y });
  };

  const activeSize = product.sizes[sizeIndex] || product.sizes[0];
  const totalPrice = activeSize.priceValue * qty;

  const buildWhatsAppMessage = () => {
    if (lang === "ru") {
      return [
        "Здравствуйте, Sawah Interior,",
        `Я хотел(а) бы уточнить информацию о товаре *${product.title}*.`,
        "",
        "Детали заказа:",
        `- Товар: ${product.title}`,
        `- Размер: ${activeSize.label} (${activeSize.dimensi})`,
        `- Количество: ${qty}`,
        `- Примерная сумма: ${formatRupiah(totalPrice)}`,
        "",
        "Подскажите, пожалуйста, наличие и варианты на заказ. Спасибо!",
      ].join("\n");
    }

    if (isEn) {
      return [
        "Hello Sawah Interior,",
        `I would like to inquire about the product *${product.title}*.`,
        "",
        "Order Details:",
        `- Product: ${product.title}`,
        `- Size: ${activeSize.label} (${activeSize.dimensi})`,
        `- Quantity: ${qty}`,
        `- Estimated Total: ${formatRupiah(totalPrice)}`,
        "",
        "Please let me know about availability and custom options. Thank you!",
      ].join("\n");
    }

    return [
      "Halo Sawah Interior,",
      `Saya ingin menanyakan produk *${product.title}*.`,
      "",
      "Detail Pesanan:",
      `- Produk: ${product.title}`,
      `- Ukuran: ${activeSize.label} (${activeSize.dimensi})`,
      `- Jumlah: ${qty}`,
      `- Estimasi Total: ${formatRupiah(totalPrice)}`,
      "",
      "Mohon informasi mengenai ketersediaan dan opsi custom. Terima kasih!",
    ].join("\n");
  };

  const isRu = lang === "ru";

  const handleOrder = () => {
    const message = buildWhatsAppMessage();
    setAddedNote(
      isRu
        ? `Открываем WhatsApp для ${qty}× ${product.title} (${activeSize.label}) — ${formatRupiah(totalPrice)}…`
        : isEn
          ? `Opening WhatsApp for ${qty}× ${product.title} (${activeSize.label}) — ${formatRupiah(totalPrice)}…`
          : `Membuka WhatsApp untuk ${qty}× ${product.title} (${activeSize.label}) — ${formatRupiah(totalPrice)}…`
    );
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="pdp-wrap">
      <nav className="breadcrumb pdp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">{isRu ? "Главная" : isEn ? "Home" : "Beranda"}</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/kategori/${product.category}`}>
          {product.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <div className="pdp-grid">
        {/* Left: vertical thumbnail strip + large clean main photo */}
        <div className="pdp-gallery">
          <div
            className="pdp-thumbs"
            role="group"
            aria-label={isEn ? "Product gallery" : "Galeri foto produk"}
          >
            {product.gallery.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                className={`pdp-thumb${selectedImage === idx ? " is-active" : ""}`}
                onClick={() => setSelectedImage(idx)}
                aria-label={`${isEn ? "View photo" : "Lihat foto"} ${idx + 1} ${product.title}`}
                aria-pressed={selectedImage === idx}
              >
                <img src={src} alt="" width={88} height={88} />
              </button>
            ))}
          </div>

          <div
            className={`pdp-main-media${zoom.active ? " is-zoomed" : ""}`}
            onMouseMove={handleZoomMove}
            onMouseEnter={handleZoomMove}
            onMouseLeave={() => setZoom((z) => ({ ...z, active: false }))}
            title={isEn ? "Hover to zoom detail" : "Arahkan kursor untuk memperbesar detail"}
          >
            <img
              src={product.gallery[selectedImage] || product.image}
              alt={product.alt}
              width={900}
              height={720}
              style={{
                transformOrigin: `${zoom.x}% ${zoom.y}%`,
              }}
            />
            <span className="pdp-zoom-hint" aria-hidden="true">
              {isRu ? "Наведите для увеличения" : isEn ? "Hover to zoom" : "Arahkan untuk zoom"}
            </span>
          </div>
        </div>

        {/* Right: clean purchase panel */}
        <div className="pdp-info">
          <div className="pdp-title-row">
            <h1>{product.title}</h1>
            <p className="pdp-price">{formatRupiah(activeSize.priceValue)}</p>
          </div>

          <div className="pdp-sub-row">
            <span>
              {product.subcategoryLabel}, {product.categoryLabel}
            </span>
            {product.note && <span className="pdp-note">{product.note}</span>}
          </div>

          {/* Size selector: Small / Medium / Large */}
          <div className="pdp-size-block">
            <p className="pdp-label">{isRu ? "РАЗМЕР" : isEn ? "SIZE" : "UKURAN"}</p>
            <div
              className="pdp-size-grid"
              role="group"
              aria-label={isEn ? "Select product size" : "Pilih ukuran produk"}
            >
              {product.sizes.map((size, idx) => {
                const isActive = idx === sizeIndex;
                return (
                  <button
                    key={size.key}
                    type="button"
                    className={`pdp-size-btn${isActive ? " is-active" : ""}`}
                    onClick={() => {
                      setSizeIndex(idx);
                      setAddedNote("");
                    }}
                    aria-pressed={isActive}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity stepper + wide WhatsApp CTA */}
          <div className="pdp-action-row">
            <div
              className="pdp-qty"
              aria-label={isEn ? "Order quantity" : "Jumlah pesanan"}
            >
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label={isEn ? "Decrease quantity" : "Kurangi jumlah"}
              >
                &minus;
              </button>
              <span aria-live="polite">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label={isEn ? "Increase quantity" : "Tambah jumlah"}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="pdp-add-btn btn-whatsapp"
              onClick={handleOrder}
            >
              <WhatsAppIcon />
              <span>
                {isRu
                  ? "Заказать в WhatsApp"
                  : isEn
                    ? "Order via WhatsApp"
                    : "Pesan via WhatsApp"}
              </span>
            </button>
          </div>

          <p className="pdp-leadtime">{product.leadTime}</p>
          {addedNote && (
            <p className="pdp-feedback" role="status" aria-live="polite">
              {addedNote}
            </p>
          )}

          <div className="pdp-divider" />

          {/* Product Details */}
          <div className="pdp-details">
            <h2>{isRu ? "Детали товара" : isEn ? "Product Details" : "Detail Produk"}</h2>

            <p className="pdp-label">MATERIAL</p>
            <ul className="pdp-materials">
              {product.materials.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <p className="pdp-dim-line">
              <strong>{isRu ? "РАЗМЕРЫ" : isEn ? "DIMENSIONS" : "DIMENSI"}</strong>
              <span>{activeSize.dimensi}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="pdp-divider pdp-divider-wide" />

      {/* About section below divider */}
      <section className="pdp-about">
        <h2>
          {isRu ? `О товаре ${product.title}` : isEn ? `About ${product.title}` : `Tentang ${product.title}`}
        </h2>
        <p>{product.desc}</p>
      </section>
    </div>
  );
}
