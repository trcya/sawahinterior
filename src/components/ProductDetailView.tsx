"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { type Product } from "@/data/products";
import { useLang } from "./LanguageProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

const WHATSAPP_NUMBER = "6281236281209";

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { lang, formatPrice } = useLang();
  const isEn = lang === "en";
  const isRu = lang === "ru";

  const [selectedImage, setSelectedImage] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(
    product.sizes.length <= 1 ? 0 : 1
  ); // Default: Medium (or index 0 if single size)
  const [selectedGroupChoices, setSelectedGroupChoices] = useState<Record<string, number>>({});
  const [activeOptionPhoto, setActiveOptionPhoto] = useState<string | null>(null);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [addedNote, setAddedNote] = useState("");

  // Magnifier lightbox state (adjustable zoom 1x..4x + drag to pan)
  const zoomDialogRef = useRef<HTMLDialogElement>(null);
  const [zoomLevel, setZoomLevel] = useState(2);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, px: 0, py: 0 });

  const openMagnifier = () => {
    setZoomLevel(2);
    setPan({ x: 0, y: 0 });
    zoomDialogRef.current?.showModal();
  };

  const closeMagnifier = () => {
    zoomDialogRef.current?.close();
  };

  const handlePanStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPan({
      x: dragStart.current.px + (e.clientX - dragStart.current.x),
      y: dragStart.current.py + (e.clientY - dragStart.current.y),
    });
  };

  const handlePanEnd = () => setDragging(false);

  const activeSize = product.sizes[sizeIndex] || product.sizes[0];
  const optionGroups =
    product.optionGroups && product.optionGroups.length > 0
      ? product.optionGroups.filter((g) => g.choices && g.choices.length > 0)
      : product.colors && product.colors.length > 0
        ? [
            {
              id: "default-color",
              title: isRu ? "Цвет" : isEn ? "Color" : "Warna",
              choices: product.colors,
            },
          ]
        : [];
  const availableAddons = product.addons || [];
  const selectedAddons = availableAddons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsUnitTotal = selectedAddons.reduce((sum, a) => sum + a.priceValue, 0);
  const unitPrice = activeSize.priceValue + addonsUnitTotal;
  const totalPrice = unitPrice * qty;
  const activePhoto =
    activeOptionPhoto || product.gallery[selectedImage] || product.image;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setAddedNote("");
  };

  const buildWhatsAppMessage = () => {
    const optionLines = optionGroups
      .map((g) => {
        const idx = selectedGroupChoices[g.id] ?? -1;
        const chosen = idx >= 0 ? g.choices[idx] : null;
        return chosen ? `- ${g.title}: ${chosen.name}` : null;
      })
      .filter((line): line is string => Boolean(line));

    const addonLineRu = selectedAddons.length
      ? `- Дополнения: ${selectedAddons.map((a) => `${a.label} (+${formatPrice(a.priceValue)})`).join(", ")}`
      : null;
    const addonLineEn = selectedAddons.length
      ? `- Add-Ons: ${selectedAddons.map((a) => `${a.label} (+${formatPrice(a.priceValue)})`).join(", ")}`
      : null;
    const addonLineId = selectedAddons.length
      ? `- Add-On: ${selectedAddons.map((a) => `${a.label} (+${formatPrice(a.priceValue)})`).join(", ")}`
      : null;

    if (isRu) {
      return [
        "Здравствуйте, Sawah Interior,",
        `Я хотел(а) бы уточнить информацию о товаре *${product.title}*.`,
        "",
        "Детали заказа:",
        `- Товар: ${product.title}`,
        `- Размер: ${activeSize.label} (${activeSize.dimensi})`,
        ...optionLines,
        ...(addonLineRu ? [addonLineRu] : []),
        `- Количество: ${qty}`,
        `- Примерная сумма: ${formatPrice(totalPrice)}`,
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
        ...optionLines,
        ...(addonLineEn ? [addonLineEn] : []),
        `- Quantity: ${qty}`,
        `- Estimated Total: ${formatPrice(totalPrice)}`,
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
      ...optionLines,
      ...(addonLineId ? [addonLineId] : []),
      `- Jumlah: ${qty}`,
      `- Estimasi Total: ${formatPrice(totalPrice)}`,
      "",
      "Mohon informasi mengenai ketersediaan dan opsi custom. Terima kasih!",
    ].join("\n");
  };

  const handleOrder = () => {
    const message = buildWhatsAppMessage();
    setAddedNote(
      isRu
        ? `Открываем WhatsApp для ${qty}× ${product.title} (${activeSize.label}) — ${formatPrice(totalPrice)}…`
        : isEn
          ? `Opening WhatsApp for ${qty}× ${product.title} (${activeSize.label}) — ${formatPrice(totalPrice)}…`
          : `Membuka WhatsApp untuk ${qty}× ${product.title} (${activeSize.label}) — ${formatPrice(totalPrice)}…`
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
        {/* Left: vertical thumbnail strip + calm main photo with magnifying glass button */}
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
                className={`pdp-thumb${selectedImage === idx && !activeOptionPhoto ? " is-active" : ""}`}
                onClick={() => {
                  setSelectedImage(idx);
                  setActiveOptionPhoto(null);
                }}
                aria-label={`${isEn ? "View photo" : "Lihat foto"} ${idx + 1} ${product.title}`}
                aria-pressed={selectedImage === idx && !activeOptionPhoto}
              >
                <img src={src} alt="" width={88} height={88} />
              </button>
            ))}
          </div>

          <div className="pdp-main-media pdp-main-static">
            <img
              src={activePhoto}
              alt={product.alt}
              width={900}
              height={720}
            />
            <button
              type="button"
              className="pdp-magnifier-btn"
              onClick={openMagnifier}
              aria-label={isRu ? "Увеличить фото" : isEn ? "Zoom photo" : "Perbesar foto"}
              title={isRu ? "Увеличить фото" : isEn ? "Zoom photo" : "Perbesar foto"}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />
              </svg>
              <span>{isRu ? "Лупа" : isEn ? "Zoom" : "Perbesar"}</span>
            </button>
          </div>
        </div>

        {/* Right: clean purchase panel */}
        <div className="pdp-info">
          <div className="pdp-title-row">
            <h1>{product.title}</h1>
            <p className="pdp-price">{formatPrice(unitPrice)}</p>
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

          {optionGroups.map((group) => {
            const activeIdx = selectedGroupChoices[group.id] ?? -1;
            const activeChoice = activeIdx >= 0 ? group.choices[activeIdx] || null : null;
            return (
              <div key={group.id} className="pdp-color-block">
                <p className="pdp-label">
                  {group.title.toUpperCase()}
                  {` · ${activeChoice ? activeChoice.name : "Default"}`}
                </p>
                <div
                  className="pdp-color-list"
                  role="group"
                  aria-label={group.title}
                >
                  <button
                    type="button"
                    className={`pdp-color-btn${activeIdx === -1 ? " is-active" : ""}`}
                    onClick={() => {
                      setSelectedGroupChoices((prev) => ({ ...prev, [group.id]: -1 }));
                      setActiveOptionPhoto(null);
                      setSelectedImage(0);
                      setAddedNote("");
                    }}
                    aria-pressed={activeIdx === -1}
                  >
                    <span>Default</span>
                  </button>
                  {group.choices.map((choice, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        className={`pdp-color-btn${isActive ? " is-active" : ""}`}
                        onClick={() => {
                          setSelectedGroupChoices((prev) => ({ ...prev, [group.id]: idx }));
                          if (choice.image) {
                            setActiveOptionPhoto(choice.image);
                          } else {
                            setActiveOptionPhoto(null);
                            setSelectedImage(0);
                          }
                          setAddedNote("");
                        }}
                        aria-pressed={isActive}
                      >
                        <span>{choice.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {availableAddons.length > 0 && (
            <div className="pdp-addon-block">
              <p className="pdp-label">
                {isRu ? "ДОПОЛНИТЕЛЬНО" : isEn ? "ADD-ONS (OPTIONAL)" : "ADD-ON (OPSIONAL)"}
              </p>
              <div className="pdp-addon-list" role="group" aria-label="Add-Ons">
                {availableAddons.map((addon) => {
                  const isSelected = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={`pdp-addon-item${isSelected ? " is-active" : ""}`}
                      onClick={() => toggleAddon(addon.id)}
                      aria-pressed={isSelected}
                    >
                      <span className="pdp-addon-check" aria-hidden="true">
                        {isSelected ? "✓" : "+"}
                      </span>
                      <span className="pdp-addon-name">{addon.label}</span>
                      <span className="pdp-addon-price">
                        +{formatPrice(addon.priceValue)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity stepper + WhatsApp CTA */}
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

            {product.finishing && (
              <>
                <p className="pdp-label">FINISHING</p>
                <ul className="pdp-materials">
                  {product.finishing
                    .split(",")
                    .map((f) => f.trim())
                    .filter(Boolean)
                    .map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                </ul>
              </>
            )}

            <p className="pdp-dim-line">
              <strong>{isRu ? "РАЗМЕРЫ" : isEn ? "DIMENSIONS" : "DIMENSI"}</strong>
              <span>{activeSize.dimensi}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="pdp-divider pdp-divider-wide" />

      <section className="pdp-about">
        <h2>
          {isRu ? `О товаре ${product.title}` : isEn ? `About ${product.title}` : `Tentang ${product.title}`}
        </h2>
        <p>{product.desc}</p>
      </section>

      {/* Magnifier Lightbox Modal (<dialog> native): slider 1x..4x + drag to pan */}
      <dialog
        ref={zoomDialogRef}
        className="product-dialog zoom-dialog"
        aria-label={product.title}
        onClick={(e) => {
          if (e.target === zoomDialogRef.current) closeMagnifier();
        }}
      >
        <div className="zoom-modal">
          <div className="zoom-toolbar">
            <strong>{product.title}</strong>
            <div className="zoom-controls">
              <button
                type="button"
                className="zoom-step-btn"
                onClick={() =>
                  setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(2))))
                }
                aria-label="Zoom out"
              >
                &minus;
              </button>
              <input
                type="range"
                min={1}
                max={4}
                step={0.1}
                value={zoomLevel}
                onChange={(e) => setZoomLevel(Number(e.target.value))}
                aria-label="Zoom level"
              />
              <button
                type="button"
                className="zoom-step-btn"
                onClick={() =>
                  setZoomLevel((z) => Math.min(4, Number((z + 0.5).toFixed(2))))
                }
                aria-label="Zoom in"
              >
                +
              </button>
              <span className="zoom-readout">{zoomLevel.toFixed(1)}&times;</span>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setZoomLevel(1);
                  setPan({ x: 0, y: 0 });
                }}
              >
                Reset
              </button>
            </div>
            <button
              type="button"
              className="zoom-close-btn"
              onClick={closeMagnifier}
              aria-label="Close zoom"
            >
              &times;
            </button>
          </div>

          <div
            className={`zoom-stage${dragging ? " is-dragging" : ""}`}
            onPointerDown={handlePanStart}
            onPointerMove={handlePanMove}
            onPointerUp={handlePanEnd}
            onPointerCancel={handlePanEnd}
          >
            <img
              src={activePhoto}
              alt={product.alt}
              draggable={false}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`,
              }}
            />
          </div>

          <p className="zoom-hint">
            {isRu
              ? "Перетащите фото, чтобы осмотреть детали"
              : isEn
                ? "Drag photo to pan around · Adjust slider to zoom"
                : "Geser foto untuk melihat detail · Atur slider untuk ukuran zoom"}
          </p>
        </div>
      </dialog>
    </div>
  );
}
