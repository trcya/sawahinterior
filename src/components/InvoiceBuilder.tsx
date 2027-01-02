"use client";

import { useRef, useState } from "react";
import { formatRupiah, type Product } from "@/data/products";

interface InvoiceItem {
  uid: string;
  source: "catalog" | "custom";
  name: string;
  material: string;
  dimensi: string;
  qty: number;
  price: number;
  image: string;
}

interface InvoiceBuilderProps {
  products: Product[];
  isEn: boolean;
}

const MAX_PHOTO_BYTES = 1024 * 1024; // 1 MB

async function fileToWebpDataUrl(file: File): Promise<string> {
  if (file.type === "image/webp") {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = () => reject(new Error("Failed to read file"));
      r.readAsDataURL(file);
    });
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("Invalid image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unsupported");
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL("image/webp", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDateLong(iso: string): string {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatNumberID(n: number): string {
  return Math.round(n).toLocaleString("id-ID");
}

export function InvoiceBuilder({ products, isEn }: InvoiceBuilderProps) {
  const year = new Date().getFullYear();

  // Header & client info
  const [invoiceNo, setInvoiceNo] = useState(`INV/SW/001/${year}`);
  const [invoiceDate, setInvoiceDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(plusDaysISO(7));

  const [billName, setBillName] = useState("Ibu Tiara");
  const [billAddress, setBillAddress] = useState(
    "Jl. Raya Canggu No. 18, Badung, Bali"
  );
  const [billPhone, setBillPhone] = useState("+62 813-5678-9012");

  // Payment & delivery
  const [bankName, setBankName] = useState("Bank BCA");
  const [accountNumber, setAccountNumber] = useState("123 456 7890");
  const [accountName, setAccountName] = useState("SAWAH INTERIOR");
  const [showDelivery, setShowDelivery] = useState(true);
  const [deliveryFee, setDeliveryFee] = useState("100000");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);

  // Notes
  const [notes, setNotes] = useState(
    "Mohon melakukan pembayaran sesuai total invoice.\nBukti pembayaran dapat dikirimkan kepada kami.\nProduk custom mengikuti kesepakatan produksi."
  );

  // Invoice items (starts with 1 sample catalog item if available)
  const [items, setItems] = useState<InvoiceItem[]>(() => {
    const sample = products.find((p) => p.category === "lampu") || products[0];
    if (!sample) return [];
    const med = sample.sizes[1] || sample.sizes[0];
    return [
      {
        uid: "sample-1",
        source: "catalog",
        name: sample.title,
        material: sample.shortMaterial,
        dimensi: med?.dimensi || sample.dimensi,
        qty: 1,
        price: med?.priceValue || 0,
        image: sample.image,
      },
    ];
  });

  // Picker: add from catalog
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || "");
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(1);

  // Custom item (NOT added to public catalog!)
  const [customName, setCustomName] = useState("");
  const [customMaterial, setCustomMaterial] = useState("");
  const [customDimensi, setCustomDimensi] = useState("");
  const [customQty, setCustomQty] = useState("1");
  const [customPrice, setCustomPrice] = useState("");
  const [customImage, setCustomImage] = useState("");
  const [customErr, setCustomErr] = useState("");

  const addFromCatalog = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod) return;
    const size = prod.sizes[selectedSizeIdx] || prod.sizes[0];
    setItems((prev) => [
      ...prev,
      {
        uid: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        source: "catalog",
        name: `${prod.title}${size ? ` (${size.label})` : ""}`,
        material: prod.shortMaterial,
        dimensi: size?.dimensi || prod.dimensi,
        qty: 1,
        price: size?.priceValue || 0,
        image: prod.image,
      },
    ]);
  };

  const handleCustomPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCustomErr("");
    if (file.size > MAX_PHOTO_BYTES) {
      setCustomErr(
        isEn
          ? "Photo is larger than 1 MB. Please compress it first."
          : "Ukuran foto lebih dari 1 MB."
      );
      return;
    }
    try {
      const dataUrl = await fileToWebpDataUrl(file);
      setCustomImage(dataUrl);
    } catch {
      setCustomErr(isEn ? "Failed to read image." : "Gagal membaca gambar.");
    }
  };

  const addCustomItem = () => {
    setCustomErr("");
    if (!customName.trim()) {
      setCustomErr(
        isEn ? "Enter custom item name." : "Isi nama produk custom terlebih dahulu."
      );
      return;
    }
    const price = Math.max(0, Number(customPrice) || 0);
    const qty = Math.max(1, Number(customQty) || 1);

    setItems((prev) => [
      ...prev,
      {
        uid: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        source: "custom",
        name: customName.trim(),
        material: customMaterial.trim() || "-",
        dimensi: customDimensi.trim() || "Custom",
        qty,
        price,
        image: customImage,
      },
    ]);

    setCustomName("");
    setCustomMaterial("");
    setCustomDimensi("");
    setCustomQty("1");
    setCustomPrice("");
    setCustomImage("");
  };

  const updateQty = (uid: string, qty: number) => {
    setItems((prev) =>
      prev.map((it) => (it.uid === uid ? { ...it, qty: Math.max(1, qty) } : it))
    );
  };

  const removeItem = (uid: string) => {
    setItems((prev) => prev.filter((it) => it.uid !== uid));
  };

  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const delivery = showDelivery ? Math.max(0, Number(deliveryFee) || 0) : 0;
  const grandTotal = subtotal + delivery;

  const handleDownloadPdf = async () => {
    const el = sheetRef.current;
    if (!el || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(el, {
        scale: 2,
        windowWidth: 1200,
        backgroundColor: "#ffffff",
        useCORS: true,
        ignoreElements: (node) =>
          node instanceof HTMLElement && node.classList.contains("no-print"),
        onclone: (clonedDoc) => {
          clonedDoc.documentElement.setAttribute("data-theme", "light");
          const clonedSheet = clonedDoc.getElementById("invoice-sheet");
          if (clonedSheet) {
            clonedSheet.querySelectorAll(".no-print").forEach((n) => n.remove());
            clonedSheet.querySelectorAll<HTMLElement>(".print-only").forEach((p) => {
              p.style.display = "inline";
            });
            const titleEl = clonedSheet.querySelector<HTMLElement>(".inv-title");
            if (titleEl) {
              titleEl.style.fontSize = "44px";
              titleEl.style.lineHeight = "1.2";
              titleEl.style.marginBottom = "10px";
            }
            clonedSheet.style.width = "794px";
            clonedSheet.style.maxWidth = "794px";
            clonedSheet.style.margin = "0";
            clonedSheet.style.padding = "36px";
            clonedSheet.style.background = "#ffffff";
            clonedSheet.style.color = "#1f1813";
            clonedSheet.style.border = "none";
            clonedSheet.style.boxShadow = "none";
            clonedSheet.style.overflow = "visible";

            clonedDoc.body.style.background = "#ffffff";
            clonedDoc.body.style.margin = "0";
            clonedDoc.body.style.padding = "0";
            clonedDoc.body.innerHTML = "";
            clonedDoc.body.appendChild(clonedSheet);
          }
        },
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const maxW = pageWidth - margin * 2;
      const imgH = (canvas.height * maxW) / canvas.width;

      if (imgH <= pageHeight - margin * 2) {
        pdf.addImage(imgData, "PNG", margin, margin, maxW, imgH, undefined, "FAST");
      } else {
        const ratio = (pageHeight - margin * 2) / imgH;
        const scaledW = maxW * ratio;
        const xOffset = (pageWidth - scaledW) / 2;
        pdf.addImage(imgData, "PNG", xOffset, margin, scaledW, pageHeight - margin * 2, undefined, "FAST");
      }

      const safeNo = (invoiceNo || "Sawah-Interior").replace(/[^a-zA-Z0-9_-]+/g, "-");
      pdf.save(`Invoice-${safeNo}.pdf`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSendWhatsApp = () => {
    const cleanPhone = billPhone.replace(/[^0-9]/g, "");
    const targetPhone = cleanPhone.startsWith("0")
      ? `62${cleanPhone.slice(1)}`
      : cleanPhone;

    const lines = [
      `*INVOICE ${invoiceNo}*`,
      `Sawah Interior · Bali`,
      ``,
      `Kepada: ${billName}`,
      `Tanggal: ${formatDateLong(invoiceDate)}`,
      `Jatuh Tempo: ${formatDateLong(dueDate)}`,
      ``,
      `*Detail Pesanan:*`,
      ...items.map(
        (it, idx) =>
          `${idx + 1}. ${it.name} (${it.dimensi}) × ${it.qty} = ${formatRupiah(
            it.price * it.qty
          )}`
      ),
      ``,
      `Subtotal: ${formatRupiah(subtotal)}`,
      ...(showDelivery ? [`Delivery: ${formatRupiah(delivery)}`] : []),
      `*TOTAL: ${formatRupiah(grandTotal)}*`,
      ``,
      `Pembayaran: ${bankName} — ${accountNumber} a/n ${accountName}`,
    ].join("\n");

    const url = targetPhone
      ? `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines)}`
      : `https://wa.me/?text=${encodeURIComponent(lines)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const noteLines = notes
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="inv-builder">
      {/* LEFT / TOP CONTROLS (Hidden during print!) */}
      <div className="inv-controls no-print">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <h2>{isEn ? "Invoice Info" : "Data Invoice"}</h2>
            <div className="inv-action-btns">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleSendWhatsApp}
              >
                {isEn ? "Send WA" : "Kirim WA"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
              >
                {downloadingPdf
                  ? isEn
                    ? "Generating PDF…"
                    : "Membuat PDF…"
                  : "Download PDF"}
              </button>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="field">
              <span>No. Invoice</span>
              <input
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
              />
            </label>
            <div className="field">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                <span>{isEn ? "Delivery (Rp)" : "Ongkir / Delivery (Rp)"}</span>
                <label className="admin-checkbox-row" style={{ fontSize: "0.74rem", textTransform: "none", letterSpacing: 0 }}>
                  <input
                    type="checkbox"
                    checked={showDelivery}
                    onChange={(e) => setShowDelivery(e.target.checked)}
                  />
                  <span>{showDelivery ? (isEn ? "On" : "Aktif") : (isEn ? "Off" : "Mati")}</span>
                </label>
              </div>
              <input
                type="number"
                value={deliveryFee}
                disabled={!showDelivery}
                onChange={(e) => setDeliveryFee(e.target.value)}
                style={!showDelivery ? { opacity: 0.5 } : undefined}
              />
            </div>
            <label className="field">
              <span>Invoice Date</span>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Due Date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
            <label className="field">
              <span>{isEn ? "Bill To (Name)" : "Nama Klien"}</span>
              <input
                value={billName}
                onChange={(e) => setBillName(e.target.value)}
              />
            </label>
            <label className="field">
              <span>{isEn ? "Client Phone" : "No. Telepon / WA"}</span>
              <input
                value={billPhone}
                onChange={(e) => setBillPhone(e.target.value)}
              />
            </label>
          </div>
          <label className="field" style={{ marginTop: "0.75rem" }}>
            <span>{isEn ? "Client Address" : "Alamat Klien"}</span>
            <input
              value={billAddress}
              onChange={(e) => setBillAddress(e.target.value)}
            />
          </label>
        </div>

        {/* Add from Catalog */}
        <div className="admin-panel">
          <h2>{isEn ? "Add from Catalog" : "1. Pilih dari Catalog"}</h2>
          <div className="inv-picker-row">
            <select
              className="admin-select"
              value={selectedProdId}
              onChange={(e) => setSelectedProdId(e.target.value)}
              aria-label="Select catalog product"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.categoryLabel})
                </option>
              ))}
            </select>
            <select
              className="admin-select"
              value={selectedSizeIdx}
              onChange={(e) => setSelectedSizeIdx(Number(e.target.value))}
              aria-label="Select size"
            >
              <option value={0}>Small</option>
              <option value={1}>Medium</option>
              <option value={2}>Large</option>
            </select>
            <button
              type="button"
              className="btn btn-primary"
              onClick={addFromCatalog}
            >
              + {isEn ? "Add" : "Tambah"}
            </button>
          </div>
        </div>

        {/* Add Custom Item (NOT saved to catalog!) */}
        <div className="admin-panel">
          <div className="admin-panel-head" style={{ marginBottom: "0.75rem" }}>
            <h2>
              {isEn
                ? "Add Custom Item (Private)"
                : "2. Tambah Item Custom (Khusus Invoice)"}
            </h2>
          </div>
          <p className="admin-demo-note" style={{ margin: "0 0 0.85rem" }}>
            {isEn
              ? "Items added here appear ONLY on this invoice and are NOT published to the public catalog."
              : "Item ini hanya muncul di invoice ini dan TIDAK akan masuk ke catalog website."}
          </p>

          <div className="admin-form-grid">
            <label className="field">
              <span>{isEn ? "Product Name" : "Nama Lampu / Produk Custom"}</span>
              <input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Custom Hanging Lamp — Villa A"
              />
            </label>
            <label className="field">
              <span>Material</span>
              <input
                value={customMaterial}
                onChange={(e) => setCustomMaterial(e.target.value)}
                placeholder="Rotan Sintetis & Benang"
              />
            </label>
            <label className="field">
              <span>{isEn ? "Dimensions" : "Ukuran / Dimensi"}</span>
              <input
                value={customDimensi}
                onChange={(e) => setCustomDimensi(e.target.value)}
                placeholder="Ø 45 cm · T 30 cm"
              />
            </label>
            <div className="inv-qty-price-row">
              <label className="field">
                <span>Qty</span>
                <input
                  type="number"
                  min={1}
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                />
              </label>
              <label className="field">
                <span>{isEn ? "Price (Rp)" : "Harga Satuan"}</span>
                <input
                  type="number"
                  min={0}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  placeholder="950000"
                />
              </label>
            </div>
          </div>

          <div className="inv-custom-foot">
            <label className="btn btn-ghost inv-upload-label">
              <span>
                {customImage
                  ? isEn
                    ? "Change Photo (WebP)"
                    : "Ganti Foto (WebP)"
                  : isEn
                    ? "+ Upload Photo (≤1 MB)"
                    : "+ Upload Foto (≤1 MB)"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleCustomPhoto}
                hidden
              />
            </label>
            <button
              type="button"
              className="btn btn-primary"
              onClick={addCustomItem}
            >
              + {isEn ? "Add Custom Item" : "Masukkan ke Invoice"}
            </button>
          </div>
          {customErr && (
            <p className="admin-upload-error" role="alert">
              {customErr}
            </p>
          )}
        </div>

        {/* Payment & Notes Editor */}
        <div className="admin-panel">
          <h2>{isEn ? "Payment & Notes" : "Pembayaran & Catatan"}</h2>
          <div className="admin-form-grid">
            <label className="field">
              <span>Bank</span>
              <input
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Account Number</span>
              <input
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Account Name</span>
              <input
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
              />
            </label>
          </div>
          <label className="field" style={{ marginTop: "0.75rem" }}>
            <span>Notes &amp; Terms</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* RIGHT: PRINT-READY A4 INVOICE SHEET */}
      <article ref={sheetRef} className="inv-sheet" id="invoice-sheet">
        <header className="inv-sheet-head">
          <div className="inv-logo-block">
            <img
              src="/images/logo.webp"
              alt="Sawah Interior"
              className="inv-logo"
            />
          </div>
          <div className="inv-title-block">
            <h2 className="inv-title">INVOICE</h2>
            <span className="inv-badge">{invoiceNo}</span>
          </div>
        </header>

        <hr className="inv-rule" />

        <div className="inv-parties">
          <div>
            <span className="inv-chip">FROM</span>
            <h3>SAWAH INTERIOR</h3>
            <p>Jl. Raya Kedampang No. 80, Kerobokan Kelod, Badung, Bali</p>
            <p>halo@sawahinterior.id</p>
            <p>+62 812-3628-1209</p>
          </div>
          <div className="inv-party-right">
            <span className="inv-chip">BILL TO</span>
            <h3>{billName || "-"}</h3>
            <p>{billAddress || "-"}</p>
            <p>{billPhone || "-"}</p>
          </div>
        </div>

        <hr className="inv-rule" />

        <div className="inv-dates">
          <div>
            <span className="inv-date-label">INVOICE DATE</span>
            <strong>{formatDateLong(invoiceDate)}</strong>
          </div>
          <div>
            <span className="inv-date-label">DUE DATE</span>
            <strong>{formatDateLong(dueDate)}</strong>
          </div>
        </div>

        <hr className="inv-rule" />

        <div className="inv-orders">
          <span className="inv-chip">ORDER DETAILS</span>

          <table className="inv-table">
            <thead>
              <tr>
                <th className="col-no">NO</th>
                <th className="col-prod">PRODUCT</th>
                <th>MATERIAL</th>
                <th>
                  UKURAN
                  <br />
                  (DIMENSI)
                </th>
                <th className="col-qty">QTY</th>
                <th className="col-num">PRICE (IDR)</th>
                <th className="col-num">TOTAL (IDR)</th>
                <th className="no-print col-act" aria-label="Remove" />
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "2rem" }}>
                    Belum ada item. Pilih dari catalog atau tambahkan item custom.
                  </td>
                </tr>
              ) : (
                items.map((it, idx) => (
                  <tr key={it.uid}>
                    <td className="col-no">{idx + 1}</td>
                    <td>
                      <div className="inv-prod-cell">
                        {it.image ? (
                          <img src={it.image} alt="" className="inv-prod-img" />
                        ) : (
                          <span className="inv-prod-placeholder">Custom</span>
                        )}
                        <div>
                          <strong>{it.name}</strong>
                          {it.source === "custom" && (
                            <span className="inv-custom-tag no-print">
                              Custom (non-catalog)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{it.material}</td>
                    <td>{it.dimensi}</td>
                    <td className="col-qty">
                      <span className="print-only">{it.qty}</span>
                      <input
                        type="number"
                        min={1}
                        className="inv-qty-input no-print"
                        value={it.qty}
                        onChange={(e) =>
                          updateQty(it.uid, Number(e.target.value) || 1)
                        }
                        aria-label={`Qty ${it.name}`}
                      />
                    </td>
                    <td className="col-num">{formatNumberID(it.price)}</td>
                    <td className="col-num">
                      <strong>{formatNumberID(it.price * it.qty)}</strong>
                    </td>
                    <td className="no-print col-act">
                      <button
                        type="button"
                        className="inv-remove-btn"
                        onClick={() => removeItem(it.uid)}
                        aria-label={`Remove ${it.name}`}
                      >
                        &times;
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="inv-bottom">
          <div className="inv-payment">
            <span className="inv-chip">PAYMENT INFORMATION</span>
            <div className="inv-pay-rows">
              <div>
                <span>Bank</span>
                <strong>{bankName}</strong>
              </div>
              <div>
                <span>Account Number</span>
                <strong>{accountNumber}</strong>
              </div>
              <div>
                <span>Account Name</span>
                <strong>{accountName}</strong>
              </div>
            </div>
          </div>

          <div className="inv-totals">
            <div className="inv-total-row">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            {showDelivery && (
              <div className="inv-total-row">
                <span>Delivery</span>
                <span>{formatRupiah(delivery)}</span>
              </div>
            )}
            <div className="inv-grand-row">
              <strong>TOTAL</strong>
              <strong>{formatRupiah(grandTotal)}</strong>
            </div>
          </div>
        </div>

        <footer className="inv-sheet-foot">
          <div className="inv-notes-box">
            <strong>Notes &amp; Terms</strong>
            <ul>
              {noteLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="inv-signoff">
            <img src="/images/logo.webp" alt="" className="inv-logo-sm" />
            <p>
              <em>Thank you for your purchase.</em>
            </p>
            <strong>SAWAH INTERIOR</strong>
          </div>
        </footer>
      </article>
    </div>
  );
}
