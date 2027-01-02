"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CATEGORY_CARDS,
  DEFAULT_COLLECTION_TILES,
  PRODUCTS,
  formatRupiah,
  matchesProductQuery,
  type CategoryInfo,
  type CategorySlug,
  type CollectionTile,
  type Product,
  type ProductAddon,
  type ProductColor,
  type ProductOptionGroup,
} from "@/data/products";
import {
  DEFAULT_PROJECTS,
  STORAGE_KEY_PROJECTS,
  type ProjectItem,
} from "@/data/projects";
import {
  DEFAULT_HERO_BG,
  STORAGE_KEY_HERO_BG,
  normalizeHeroBg,
  type HeroBackgroundSettings,
  type HeroTransitionType,
} from "@/data/siteSettings";
import { supabase } from "@/lib/supabase";
import { ImageCropModal } from "./ImageCropModal";
import { InvoiceBuilder } from "./InvoiceBuilder";
import { useLang } from "./LanguageProvider";
import { LangToggle } from "./LangToggle";
import { ThemeToggle } from "./ThemeToggle";

type Tab = "overview" | "products" | "categories" | "projects" | "inquiries" | "invoice";
type InquiryStatus = "pending" | "quoted" | "completed";

interface Inquiry {
  id: string;
  customer: string;
  phone: string;
  product: string;
  size: string;
  qty: number;
  note: string;
  date: string;
  status: InquiryStatus;
}

const STORAGE_KEY_PRODUCTS = "sawah-admin-products";
const STORAGE_KEY_PRODUCT_DRAFT = "sawah-admin-product-draft";
const STORAGE_KEY_INQUIRIES = "sawah-admin-inquiries";
const STORAGE_KEY_CATEGORIES = "sawah-admin-categories";
const STORAGE_KEY_TILES = "sawah-admin-collection-tiles";

interface CategoryFormState {
  key: string;
  roman: string;
  label: string;
  subtitle: string;
  description: string;
  subcategoriesText: string;
  image: string;
  posX: number;
  posY: number;
}

const EMPTY_CAT_FORM: CategoryFormState = {
  key: "",
  roman: "V",
  label: "",
  subtitle: "",
  description: "",
  subcategoriesText: "",
  image: "/images/decor.jpg",
  posX: 50,
  posY: 50,
};

function parsePos(pos?: string): { x: number; y: number } {
  if (!pos) return { x: 50, y: 50 };
  const matches = pos.match(/(\d+(?:\.\d+)?)%/g);
  if (!matches || matches.length < 2) return { x: 50, y: 50 };
  return {
    x: Math.min(100, Math.max(0, Math.round(parseFloat(matches[0])))),
    y: Math.min(100, Math.max(0, Math.round(parseFloat(matches[1])))),
  };
}

const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: "INQ-104",
    customer: "Ayu Lestari (Villa Uma)",
    phone: "6281234561122",
    product: "Lampu Gantung Sawah",
    size: "Large",
    qty: 6,
    note: "Custom synthetic rattan for outdoor dining area",
    date: "2026-12-23",
    status: "pending",
  },
  {
    id: "INQ-103",
    customer: "Made Pratama",
    phone: "6281337890044",
    product: "Meja Makan Lembah",
    size: "Large",
    qty: 1,
    note: "Natural matte finish, delivery to Canggu",
    date: "2026-12-22",
    status: "quoted",
  },
  {
    id: "INQ-102",
    customer: "Nadia Wijaya",
    phone: "6281799234411",
    product: "Kursi Santai Padi",
    size: "Medium",
    qty: 4,
    note: "Cream linen cushion for cafe corner",
    date: "2026-12-20",
    status: "completed",
  },
  {
    id: "INQ-101",
    customer: "Tomás Herrera",
    phone: "6281236281209",
    product: "Sofa Linen Kapas",
    size: "Large",
    qty: 2,
    note: "For Ubud boutique guesthouse lobby",
    date: "2026-12-19",
    status: "quoted",
  },
];

const STATUS_CYCLE: Record<InquiryStatus, InquiryStatus> = {
  pending: "quoted",
  quoted: "completed",
  completed: "pending",
};

interface DbProductRow {
  id: string;
  title: string;
  category: CategorySlug;
  subcategory: string;
  subcategory_label: string;
  category_label: string;
  short_material: string;
  material: string;
  materials: string[];
  finishing?: string | null;
  price: string;
  dimensi: string;
  lead_time: string;
  note: string | null;
  description: string;
  image: string;
  gallery: string[];
  alt: string;
  sizes: Product["sizes"];
  addons?: ProductAddon[] | null;
  colors?: ProductColor[] | null;
  option_groups?: ProductOptionGroup[] | null;
}

function rowToProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    subcategory: row.subcategory,
    subcategoryLabel: row.subcategory_label,
    categoryLabel: row.category_label,
    shortMaterial: row.short_material,
    material: row.material,
    materials: row.materials || [],
    finishing: row.finishing || undefined,
    price: row.price,
    dimensi: row.dimensi,
    leadTime: row.lead_time,
    note: row.note || undefined,
    desc: row.description,
    image: row.image,
    gallery: row.gallery || [row.image],
    alt: row.alt,
    sizes: row.sizes || [],
    addons: Array.isArray(row.addons) ? row.addons : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    optionGroups: Array.isArray(row.option_groups) ? row.option_groups : [],
  };
}

function productToRow(p: Product): DbProductRow {
  return {
    id: p.id,
    title: p.title,
    category: p.category,
    subcategory: p.subcategory,
    subcategory_label: p.subcategoryLabel,
    category_label: p.categoryLabel,
    short_material: p.shortMaterial,
    material: p.material,
    materials: p.materials,
    finishing: p.finishing ?? null,
    price: p.price,
    dimensi: p.dimensi,
    lead_time: p.leadTime,
    note: p.note ?? null,
    description: p.desc,
    image: p.image,
    gallery: p.gallery,
    alt: p.alt,
    sizes: p.sizes,
    addons: p.addons || [],
    colors: p.colors || [],
    option_groups: p.optionGroups || [],
  };
}

interface ProductFormState {
  id: string;
  selectedTileId?: string;
  title: string;
  category: CategorySlug;
  subcategory: string;
  shortMaterial: string;
  finishing: string;
  sizeMode: "multi" | "single";
  singleSizeLabel: string;
  priceSingle: string;
  dimensiSingle: string;
  priceSmall: string;
  priceMedium: string;
  priceLarge: string;
  dimensiSmall: string;
  dimensiMedium: string;
  dimensiLarge: string;
  leadTime: string;
  note: string;
  desc: string;
  image: string;
  gallery: string[];
  addons: ProductAddon[];
  colors: ProductColor[];
  optionGroups: ProductOptionGroup[];
}

const EMPTY_FORM: ProductFormState = {
  id: "",
  selectedTileId: "pendant-lamp",
  title: "",
  category: "lampu",
  subcategory: "lampu-gantung",
  shortMaterial: "Rotan & Benang",
  finishing: "",
  sizeMode: "multi",
  singleSizeLabel: "One Size",
  priceSingle: "1100000",
  dimensiSingle: "Ø 45 × T 55 cm",
  priceSmall: "850000",
  priceMedium: "1100000",
  priceLarge: "1450000",
  dimensiSmall: "Ø 35 × T 40 cm",
  dimensiMedium: "Ø 45 × T 55 cm",
  dimensiLarge: "Ø 60 × T 70 cm",
  leadTime: "Pre-Order: 2–4 Minggu",
  note: "*Tersedia opsi custom ukuran",
  desc: "",
  image: "/images/lamp-pendant.jpg",
  gallery: ["/images/lamp-pendant.jpg"],
  addons: [],
  colors: [],
  optionGroups: [],
};

const MAX_IMAGE_BYTES = 1024 * 1024; // 1 MB
const STORAGE_BUCKET = "product-images";

/** Convert any image file (PNG/JPG/WebP) to WebP <= 1 MB using native Canvas API */
async function convertToWebP(file: File, quality = 0.85): Promise<Blob> {
  if (file.type === "image/webp" && file.size <= MAX_IMAGE_BYTES) return file;
  const img = new Image();
  const objectUrl = URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Gagal membaca gambar"));
      img.src = objectUrl;
    });

    const encode = (w: number, h: number, q: number) =>
      new Promise<Blob | null>((resolve) => {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((b) => resolve(b), "image/webp", q);
      });

    let blob = await encode(img.naturalWidth, img.naturalHeight, quality);
    if (!blob) throw new Error("Gagal mengonversi ke WebP");

    // Jika hasil WebP masih > 1 MB, turunkan kualitas otomatis
    for (const q of [0.72, 0.58]) {
      if (blob.size <= MAX_IMAGE_BYTES) break;
      const next = await encode(img.naturalWidth, img.naturalHeight, q);
      if (next) blob = next;
    }

    // Jika masih > 1 MB (foto resolusi sangat besar), perkecil dimensi maks 1920px
    if (blob.size > MAX_IMAGE_BYTES) {
      const maxDim = 1920;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      if (scale < 1) {
        const resized = await encode(
          Math.round(img.naturalWidth * scale),
          Math.round(img.naturalHeight * scale),
          0.75
        );
        if (resized) blob = resized;
      }
    }

    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AdminDashboard() {
  const { lang } = useLang();
  const isEn = lang === "en";

  const [tab, setTab] = useState<Tab>("overview");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryInfo[]>(() =>
    CATEGORY_CARDS.filter((c) => c.key !== "lemari")
  );
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [tiles, setTiles] = useState<CollectionTile[]>(DEFAULT_COLLECTION_TILES);
  const [editingTile, setEditingTile] = useState<CollectionTile | null>(null);
  const [editingTileCatKey, setEditingTileCatKey] = useState<CategorySlug>("lampu");
  const [editingTileSubText, setEditingTileSubText] = useState("");
  const tileDialogRef = useRef<HTMLDialogElement>(null);
  const [inquiries, setInquiries] = useState<Inquiry[]>(INITIAL_INQUIRIES);
  const [dbMode, setDbMode] = useState<"loading" | "supabase" | "local">("loading");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<string>("semua");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [previewSizeKey, setPreviewSizeKey] = useState<"small" | "medium" | "large" | "standard">("medium");
  const [previewMode, setPreviewMode] = useState<"detail" | "card">("detail");
  const [previewAddonIds, setPreviewAddonIds] = useState<string[]>([]);
  const [previewColorIdx, setPreviewColorIdx] = useState(-1);
  const [previewGroupChoices, setPreviewGroupChoices] = useState<Record<string, number>>({});
  const [previewOptionPhoto, setPreviewOptionPhoto] = useState<string | null>(null);
  const [previewUseColorPhoto, setPreviewUseColorPhoto] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [editingCatKey, setEditingCatKey] = useState<string | null>(null);
  const [catForm, setCatForm] = useState<CategoryFormState>(EMPTY_CAT_FORM);
  const [catUploadStatus, setCatUploadStatus] = useState("");
  const [catUploadError, setCatUploadError] = useState("");
  const [catUploading, setCatUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [toast, setToast] = useState("");
  const [cropState, setCropState] = useState<{
    open: boolean;
    src: string;
    target: "category" | "product" | "tile" | "hero";
    aspect?: number;
    heroIdx?: number;
  }>({ open: false, src: "", target: "category" });

  const dialogRef = useRef<HTMLDialogElement>(null);
  const catDialogRef = useRef<HTMLDialogElement>(null);
  const projectDialogRef = useRef<HTMLDialogElement>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectItem>({
    id: "",
    roman: "V",
    title: "",
    type: "",
    scope: "",
    year: String(new Date().getFullYear()),
    image: "/images/hero.jpg",
    alt: "",
  });
  const [projectUploadStatus, setProjectUploadStatus] = useState("");
  const [projectUploadError, setProjectUploadError] = useState("");
  const [projectUploading, setProjectUploading] = useState(false);
  const [heroBg, setHeroBg] = useState<HeroBackgroundSettings>(DEFAULT_HERO_BG);
  const [heroPos, setHeroPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [heroUploadStatus, setHeroUploadStatus] = useState("");
  const [heroUploadError, setHeroUploadError] = useState("");
  const [heroUploading, setHeroUploading] = useState(false);
  const [heroPreviewIdx, setHeroPreviewIdx] = useState(0);
  const [newHeroUrl, setNewHeroUrl] = useState("");

  const openCropper = (
    src: string,
    target: "category" | "product" | "tile" | "hero",
    aspect = 1,
    heroIdx?: number
  ) => {
    setCropState({ open: true, src, target, aspect, heroIdx });
  };

  const getCategoryKeyFromTile = (tile: CollectionTile): CategorySlug => {
    const match = tile.href.match(/\/kategori\/([a-z0-9-]+)/i);
    if (match && match[1]) return match[1] as CategorySlug;
    return tile.group === "lighting" ? "lampu" : "meja";
  };

  const getTileSubcategories = (tile: CollectionTile) => {
    if (Array.isArray(tile.subcategories) && tile.subcategories.length > 0) {
      return tile.subcategories;
    }
    const def = DEFAULT_COLLECTION_TILES.find((d) => d.id === tile.id);
    if (def?.subcategories && def.subcategories.length > 0) {
      return def.subcategories;
    }
    return [];
  };

  const openTileEditor = (tile: CollectionTile) => {
    const catKey = getCategoryKeyFromTile(tile);
    const tileSubs = getTileSubcategories(tile);
    const defaultSubText = tileSubs.map((s) => s.label).join(", ");
    let restoredTile: CollectionTile | null = null;
    let restoredSubText: string | null = null;
    try {
      const raw = localStorage.getItem(`sawah-admin-tile-draft-${tile.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { tile?: CollectionTile; subText?: string };
        if (parsed?.tile) restoredTile = parsed.tile;
        if (typeof parsed?.subText === "string") restoredSubText = parsed.subText;
      }
    } catch {
      // Ignore corrupt draft
    }
    setEditingTile(restoredTile || { ...tile });
    setEditingTileCatKey(catKey);
    setEditingTileSubText(restoredSubText !== null ? restoredSubText : defaultSubText);
    tileDialogRef.current?.showModal();
  };

  const saveTiles = async (next: CollectionTile[]) => {
    setTiles(next);
    try {
      localStorage.setItem(STORAGE_KEY_TILES, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    if (dbMode === "supabase" && supabase) {
      const { error } = await supabase.from("site_settings").upsert({
        key: "collection_tiles",
        value: next,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        showToast(
          isEn
            ? "Saved locally (run SQL for site_settings table)"
            : "Tersimpan lokal (jalankan SQL tabel site_settings di Supabase)"
        );
      }
    }
  };

  const handleSaveTile = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingTile) return;

    const customSubs = editingTileSubText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((lbl) => ({
        key: lbl
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        label: lbl,
      }));

    const updatedTile: CollectionTile = {
      ...editingTile,
      subcategories: customSubs,
    };
    const nextTiles = tiles.map((t) => (t.id === updatedTile.id ? updatedTile : t));
    await saveTiles(nextTiles);

    // Merge sub-categories from ALL tiles sharing the same category key so editing 1 card never wipes out the others
    const targetKey = getCategoryKeyFromTile(updatedTile) || editingTileCatKey;
    const catObj =
      categories.find((c) => c.key === targetKey) ||
      CATEGORY_CARDS.find((c) => c.key === targetKey);
    if (catObj) {
      const mergedMap = new Map<string, { key: string; label: string }>();
      for (const t of nextTiles) {
        if (getCategoryKeyFromTile(t) !== targetKey) continue;
        for (const sub of getTileSubcategories(t)) {
          if (sub.key && sub.key !== "semua" && !mergedMap.has(sub.key)) {
            mergedMap.set(sub.key, sub);
          }
        }
      }
      const updatedCat: CategoryInfo = {
        ...catObj,
        subcategories: [
          { key: "semua", label: `Semua ${catObj.label}` },
          ...Array.from(mergedMap.values()),
        ],
      };
      const nextCats = categories.some((c) => c.key === updatedCat.key)
        ? categories.map((c) => (c.key === updatedCat.key ? updatedCat : c))
        : [...categories, updatedCat];
      setCategories(nextCats);

      if (dbMode === "supabase" && supabase) {
        await supabase.from("categories").upsert({
          key: updatedCat.key,
          roman: updatedCat.roman,
          label: updatedCat.label,
          subtitle: updatedCat.subtitle,
          description: updatedCat.description,
          image: updatedCat.image,
          image_position: updatedCat.imagePosition || "50% 50%",
          alt: updatedCat.alt,
          subcategories: updatedCat.subcategories,
        });
      }
      try {
        localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(nextCats));
      } catch {
        // Ignore storage errors
      }
    }

    try {
      localStorage.removeItem(`sawah-admin-tile-draft-${editingTile.id}`);
    } catch {
      // Ignore storage errors
    }
    tileDialogRef.current?.close();
    showToast(isEn ? "Collection card & sub-categories updated" : "Kartu koleksi & sub-kategori diperbarui");
  };

  const handleTileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editingTile) return;
    const webpBlob = await convertToWebP(file, 0.85);
    if (webpBlob.size > MAX_IMAGE_BYTES) {
      showToast(isEn ? "Converted WebP still exceeds 1 MB" : "Hasil konversi WebP masih melebihi 1 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropState({ open: true, src: reader.result, target: "tile" as "category" });
      }
    };
    reader.readAsDataURL(webpBlob);
  };

  const handleCropApply = async (blob: Blob, dataUrl: string) => {
    const target = cropState.target;
    const heroIdx = cropState.heroIdx ?? 0;
    setCropState((prev) => ({ ...prev, open: false }));
    const kb = Math.round(blob.size / 1024);

    let finalUrl = dataUrl;
    if (supabase) {
      const fileName = `${target}-${Date.now()}.webp`;
      const { error: upErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, blob, {
          contentType: "image/webp",
          upsert: false,
        });
      if (!upErr) {
        finalUrl = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(fileName).data.publicUrl;
      }
    }

    if (target === "category") {
      setCatForm((prev) => ({ ...prev, image: finalUrl, posX: 50, posY: 50 }));
      setCatUploadStatus(
        isEn
          ? `Cropped & saved as WebP (${kb} KB).`
          : `Berhasil dipotong & diubah ke WebP (${kb} KB).`
      );
    } else if (target === "tile") {
      setEditingTile((prev) =>
        prev ? { ...prev, image: finalUrl, imagePosition: "50% 50%" } : prev
      );
      showToast(
        isEn
          ? `Cropped as WebP (${kb} KB). Click Save.`
          : `Berhasil dipotong (${kb} KB). Klik Simpan.`
      );
    } else if (target === "hero") {
      setHeroBg((prev) => {
        const nextImages = prev.images.map((img, i) => (i === heroIdx ? finalUrl : img));
        const nextPositions = (prev.positions || prev.images.map(() => prev.position || "50% 50%")).map(
          (pos, i) => (i === heroIdx ? "50% 50%" : pos)
        );
        return {
          ...prev,
          image: nextImages[0] || prev.image,
          images: nextImages,
          positions: nextPositions,
        };
      });
      setHeroPos({ x: 50, y: 50 });
      showToast(
        isEn
          ? `Hero photo #${heroIdx + 1} cropped (${kb} KB). Click Save Background.`
          : `Foto background #${heroIdx + 1} dipotong (${kb} KB). Klik Simpan Background.`
      );
    } else {
      addGalleryImage(finalUrl);
      setUploadStatus(
        isEn
          ? `Cropped & added as WebP (${kb} KB).`
          : `Berhasil dipotong & ditambahkan ke galeri (${kb} KB).`
      );
    }
  };

  const openNewCategory = () => {
    setEditingCatKey(null);
    setCatForm({
      ...EMPTY_CAT_FORM,
      roman: String(categories.length + 1),
    });
    setCatUploadError("");
    setCatUploadStatus("");
    catDialogRef.current?.showModal();
  };

  const openEditCategory = (cat: CategoryInfo) => {
    const pos = parsePos(cat.imagePosition);
    setEditingCatKey(cat.key);
    setCatForm({
      key: cat.key,
      roman: cat.roman,
      label: cat.label,
      subtitle: cat.subtitle,
      description: cat.description,
      subcategoriesText: cat.subcategories
        .filter((s) => s.key !== "semua")
        .map((s) => s.label)
        .join(", "),
      image: cat.image,
      posX: pos.x,
      posY: pos.y,
    });
    setCatUploadError("");
    setCatUploadStatus("");
    catDialogRef.current?.showModal();
  };

  const handleCategoryImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCatUploadError("");
    setCatUploadStatus("");

    if (!file.type.startsWith("image/")) {
      setCatUploadError(
        isEn ? "Please select an image file." : "Pilih file gambar (PNG, JPG, WebP)."
      );
      return;
    }

    setCatUploading(true);
    try {
      const webpBlob = await convertToWebP(file, 0.85);
      if (webpBlob.size > MAX_IMAGE_BYTES) {
        const sizeMb = (webpBlob.size / (1024 * 1024)).toFixed(2);
        setCatUploadError(
          isEn
            ? `Converted WebP is still too large (${sizeMb} MB). Max 1 MB.`
            : `Hasil WebP masih terlalu besar (${sizeMb} MB). Maksimal 1 MB.`
        );
        return;
      }
      const kb = Math.round(webpBlob.size / 1024);
      const fileName = `cat-${Date.now()}-${file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.webp`;

      if (supabase) {
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(fileName, webpBlob, {
            contentType: "image/webp",
            upsert: false,
          });
        if (!upErr) {
          const { data } = supabase.storage
            .from(STORAGE_BUCKET)
            .getPublicUrl(fileName);
          setCatForm((prev) => ({ ...prev, image: data.publicUrl }));
          setCatUploadStatus(
            isEn
              ? `Converted to WebP (${kb} KB) & uploaded.`
              : `Diubah ke WebP (${kb} KB) & diunggah.`
          );
          return;
        }
      }

      // Open square Edit Image cropper right after selecting a file
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          openCropper(reader.result, "category");
        }
      };
      reader.readAsDataURL(webpBlob);
    } catch (err) {
      setCatUploadError(
        err instanceof Error ? err.message : "Gagal memproses foto."
      );
    } finally {
      setCatUploading(false);
    }
  };

  const handleSaveCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const label = catForm.label.trim();
    if (!label) return;

    const slug = (
      editingCatKey ||
      label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
    ) as CategorySlug;

    const customSubs = catForm.subcategoriesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => ({
        key: s
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
        label: s,
      }));

    const built: CategoryInfo = {
      key: slug,
      roman: catForm.roman.trim() || "V",
      label,
      subtitle: catForm.subtitle.trim() || `Koleksi ${label}`,
      description:
        catForm.description.trim() ||
        `Koleksi ${label} buatan workshop Sawah Interior, Kerobokan, Bali.`,
      image: catForm.image.trim() || "/images/decor.jpg",
      imagePosition: `${catForm.posX}% ${catForm.posY}%`,
      alt: `Kategori ${label}`,
      subcategories: [{ key: "semua", label: `Semua ${label}` }, ...customSubs],
    };

    if (dbMode === "supabase" && supabase) {
      await supabase.from("categories").upsert({
        key: built.key,
        roman: built.roman,
        label: built.label,
        subtitle: built.subtitle,
        description: built.description,
        image: built.image,
        alt: built.alt,
        subcategories: built.subcategories,
      });
    }

    const next = editingCatKey
      ? categories.map((c) => (c.key === editingCatKey ? built : c))
      : [...categories, built];
    setCategories(next);
    try {
      localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    showToast(
      editingCatKey
        ? isEn
          ? "Category updated"
          : "Kategori diperbarui"
        : isEn
          ? "Category added"
          : "Kategori ditambahkan"
    );
    catDialogRef.current?.close();
  };

  const handleDeleteCategory = async (key: string, label: string) => {
    const ok = window.confirm(
      isEn ? `Delete category "${label}"?` : `Hapus kategori "${label}"?`
    );
    if (!ok) return;
    if (dbMode === "supabase" && supabase) {
      await supabase.from("categories").delete().eq("key", key);
    }
    const next = categories.filter((c) => c.key !== key);
    setCategories(next);
    try {
      localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    showToast(isEn ? "Category deleted" : "Kategori dihapus");
  };

  const addGalleryImage = (url: string) => {
    const clean = url.trim();
    if (!clean) return;
    setForm((prev) => {
      const nextGallery = prev.gallery.includes(clean)
        ? prev.gallery
        : [...prev.gallery, clean];
      return {
        ...prev,
        image: prev.image || clean,
        gallery: nextGallery,
      };
    });
  };

  const setAsThumbnail = (url: string) => {
    setForm((prev) => {
      const rest = prev.gallery.filter((g) => g !== url);
      return { ...prev, image: url, gallery: [url, ...rest] };
    });
  };

  const removeGalleryImage = (url: string) => {
    setForm((prev) => {
      const nextGallery = prev.gallery.filter((g) => g !== url);
      const nextThumb =
        prev.image === url ? nextGallery[0] || "" : prev.image;
      return { ...prev, image: nextThumb, gallery: nextGallery };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError("");
    setUploadStatus("");

    if (!file.type.startsWith("image/")) {
      setUploadError(
        isEn ? "Please select an image file (PNG, JPG, or WebP)." : "Pilih file gambar (PNG, JPG, atau WebP)."
      );
      return;
    }

    setUploading(true);
    try {
      const webpBlob = await convertToWebP(file, 0.85);
      if (webpBlob.size > MAX_IMAGE_BYTES) {
        const sizeMb = (webpBlob.size / (1024 * 1024)).toFixed(2);
        setUploadError(
          isEn
            ? `Converted WebP is still too large (${sizeMb} MB). Maximum size is 1 MB.`
            : `Hasil konversi WebP masih terlalu besar (${sizeMb} MB). Maksimal 1 MB.`
        );
        return;
      }
      const kb = Math.round(webpBlob.size / 1024);
      const fileName = `${Date.now()}-${file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.webp`;

      // Try uploading to Supabase Storage bucket `product-images`
      if (supabase) {
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(fileName, webpBlob, {
            contentType: "image/webp",
            upsert: false,
          });

        if (!upErr) {
          const { data } = supabase.storage
            .from(STORAGE_BUCKET)
            .getPublicUrl(fileName);
          addGalleryImage(data.publicUrl);
          setUploadStatus(
            isEn
              ? `Converted to WebP (${kb} KB) & added to gallery.`
              : `Otomatis diubah ke WebP (${kb} KB) & ditambahkan ke galeri.`
          );
          return;
        }
      }

      // Fallback: local WebP Data URL preview if Storage bucket isn't created yet
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          addGalleryImage(reader.result);
          setUploadStatus(
            isEn
              ? `Converted to WebP (${kb} KB) & added. Create bucket "${STORAGE_BUCKET}" in Supabase Storage for permanent URLs.`
              : `Otomatis diubah ke WebP (${kb} KB) & ditambahkan. Buat bucket "${STORAGE_BUCKET}" di Supabase Storage untuk URL permanen.`
          );
        }
      };
      reader.readAsDataURL(webpBlob);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to process image."
            : "Gagal memproses gambar."
      );
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function load() {
      if (!supabase) {
        if (active) setDbMode("local");
        return;
      }

      const [prodRes, inqRes, catRes, projRes, heroRes, tilesRes] = await Promise.all([
        supabase.from("products").select("*").order("created_at", { ascending: false }),
        supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
        supabase.from("categories").select("*").order("created_at", { ascending: true }),
        supabase.from("projects").select("*").order("created_at", { ascending: true }),
        supabase.from("site_settings").select("value").eq("key", "hero_bg").maybeSingle(),
        supabase.from("site_settings").select("value").eq("key", "collection_tiles").maybeSingle(),
      ]);

      if (!active) return;

      if (!tilesRes.error && Array.isArray(tilesRes.data?.value) && tilesRes.data.value.length > 0) {
        setTiles(tilesRes.data.value as CollectionTile[]);
      } else {
        try {
          const savedTiles = localStorage.getItem(STORAGE_KEY_TILES);
          if (savedTiles) setTiles(JSON.parse(savedTiles));
        } catch {
          // Ignore storage errors
        }
      }

      if (!catRes.error && catRes.data && catRes.data.length > 0) {
        const dbCats = catRes.data as CategoryInfo[];
        const dbMap = new Map(dbCats.map((c) => [c.key, c]));
        const mergedCats = CATEGORY_CARDS.filter((c) => c.key !== "lemari").map(
          (def) => dbMap.get(def.key) || def
        );
        for (const extra of dbCats) {
          if (extra.key !== "lemari" && !CATEGORY_CARDS.some((d) => d.key === extra.key)) {
            mergedCats.push(extra);
          }
        }
        setCategories(mergedCats);
      }

      if (!heroRes.error && heroRes.data?.value) {
        const merged = normalizeHeroBg(heroRes.data.value as Partial<HeroBackgroundSettings>);
        setHeroBg(merged);
        setHeroPos(parsePos(merged.position));
      } else {
        try {
          const savedHero = localStorage.getItem(STORAGE_KEY_HERO_BG);
          if (savedHero) {
            const merged = normalizeHeroBg(JSON.parse(savedHero) as Partial<HeroBackgroundSettings>);
            setHeroBg(merged);
            setHeroPos(parsePos(merged.position));
          }
        } catch {
          // Ignore storage errors
        }
      }

      if (!projRes.error && projRes.data && projRes.data.length > 0) {
        setProjectsList(projRes.data as ProjectItem[]);
      } else {
        try {
          const savedProj = localStorage.getItem(STORAGE_KEY_PROJECTS);
          if (savedProj) setProjectsList(JSON.parse(savedProj));
        } catch {
          // Ignore storage errors
        }
      }

      if (!prodRes.error && !inqRes.error) {
        setProducts((prodRes.data as DbProductRow[]).map(rowToProduct));
        setInquiries(
          (inqRes.data || []).map((row) => ({
            id: row.id,
            customer: row.customer,
            phone: row.phone,
            product: row.product,
            size: row.size,
            qty: row.qty,
            note: row.note || "",
            date: String(row.created_at || "").slice(0, 10),
            status: row.status as InquiryStatus,
          }))
        );
        setDbMode("supabase");
        return;
      }

      // Graceful fallback if SQL schema hasn't been executed yet
      try {
        const savedProducts = localStorage.getItem(STORAGE_KEY_PRODUCTS);
        if (savedProducts) setProducts(JSON.parse(savedProducts));
        const savedInquiries = localStorage.getItem(STORAGE_KEY_INQUIRIES);
        if (savedInquiries) setInquiries(JSON.parse(savedInquiries));
        const savedCats = localStorage.getItem(STORAGE_KEY_CATEGORIES);
        if (savedCats) setCategories(JSON.parse(savedCats));
        const savedTiles = localStorage.getItem(STORAGE_KEY_TILES);
        if (savedTiles) setTiles(JSON.parse(savedTiles));
        const savedProj = localStorage.getItem(STORAGE_KEY_PROJECTS);
        if (savedProj) setProjectsList(JSON.parse(savedProj));
        const savedHero = localStorage.getItem(STORAGE_KEY_HERO_BG);
        if (savedHero) {
          const merged = normalizeHeroBg(JSON.parse(savedHero) as Partial<HeroBackgroundSettings>);
          setHeroBg(merged);
          setHeroPos(parsePos(merged.position));
        }
      } catch {
        // Ignore storage errors
      }
      setDbMode("local");
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // Auto-save new & edit product drafts so accidental close/refresh never loses form data
  useEffect(() => {
    if (editingId !== null) {
      if (!dialogRef.current?.open) return;
      try {
        localStorage.setItem(`sawah-admin-edit-product-${editingId}`, JSON.stringify(form));
      } catch {
        // Ignore storage errors
      }
      return;
    }
    const isDirty =
      form.title.trim() !== "" ||
      form.desc.trim() !== "" ||
      form.addons.length > 0 ||
      form.colors.length > 0 ||
      form.optionGroups.length > 0 ||
      form.image !== EMPTY_FORM.image ||
      form.gallery.length > 1;
    if (!isDirty) return;
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCT_DRAFT, JSON.stringify(form));
      setHasDraft(true);
    } catch {
      // Ignore storage errors
    }
  }, [form, editingId]);

  // Auto-save Collection Card edit draft
  useEffect(() => {
    if (!editingTile || !tileDialogRef.current?.open) return;
    try {
      localStorage.setItem(
        `sawah-admin-tile-draft-${editingTile.id}`,
        JSON.stringify({ tile: editingTile, subText: editingTileSubText })
      );
    } catch {
      // Ignore storage errors
    }
  }, [editingTile, editingTileSubText]);

  // Auto-save Our Project draft
  useEffect(() => {
    if (!projectDialogRef.current?.open) return;
    try {
      localStorage.setItem(
        `sawah-admin-project-draft-${editingProjectId || "new"}`,
        JSON.stringify(projectForm)
      );
    } catch {
      // Ignore storage errors
    }
  }, [projectForm, editingProjectId]);

  const openNewProduct = () => {
    setEditingId(null);
    let restored: ProductFormState | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRODUCT_DRAFT);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProductFormState>;
        if (parsed && typeof parsed === "object") {
          restored = { ...EMPTY_FORM, ...parsed };
        }
      }
    } catch {
      // Ignore corrupt draft
    }
    setForm(restored || EMPTY_FORM);
    setHasDraft(Boolean(restored));
    setPreviewSizeKey("medium");
    setPreviewMode("detail");
    setPreviewAddonIds([]);
    setPreviewColorIdx(-1);
    setPreviewUseColorPhoto(false);
    setUploadError("");
    setUploadStatus("");
    dialogRef.current?.showModal();
  };

  const resetProductDraft = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_PRODUCT_DRAFT);
    } catch {
      // Ignore storage errors
    }
    setForm(EMPTY_FORM);
    setHasDraft(false);
    setPreviewSizeKey("medium");
    setPreviewAddonIds([]);
    setPreviewColorIdx(0);
    showToast(isEn ? "Form cleared" : "Form direset");
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setPreviewSizeKey("medium");
    setPreviewMode("detail");
    setPreviewAddonIds([]);
    setPreviewColorIdx(-1);
    setPreviewGroupChoices({});
    setPreviewOptionPhoto(null);
    setPreviewUseColorPhoto(false);
    setUploadError("");
    setUploadStatus("");
    const initialGroups: ProductOptionGroup[] =
      Array.isArray(p.optionGroups) && p.optionGroups.length > 0
        ? p.optionGroups.map((g) => ({
            ...g,
            choices: g.choices.map((c) => ({ ...c })),
          }))
        : Array.isArray(p.colors) && p.colors.length > 0
          ? [
              {
                id: "group-color",
                title: isEn ? "Color" : "Warna",
                choices: p.colors.map((c) => ({ ...c })),
              },
            ]
          : [];
    let restoredEdit: ProductFormState | null = null;
    try {
      const raw = localStorage.getItem(`sawah-admin-edit-product-${p.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProductFormState>;
        if (parsed && typeof parsed === "object") {
          restoredEdit = { ...EMPTY_FORM, ...parsed };
        }
      }
    } catch {
      // Ignore corrupt draft
    }
    setForm(restoredEdit || {
      id: p.id,
      selectedTileId:
        tiles.find(
          (t) =>
            getCategoryKeyFromTile(t) === p.category &&
            getTileSubcategories(t).some((s) => s.key === p.subcategory)
        )?.id ||
        tiles.find((t) => getCategoryKeyFromTile(t) === p.category)?.id ||
        tiles[0]?.id,
      title: p.title,
      category: p.category,
      subcategory: p.subcategory,
      shortMaterial: p.shortMaterial,
      finishing: p.finishing || "",
      sizeMode: p.sizes.length === 1 ? "single" : "multi",
      singleSizeLabel: p.sizes[0]?.label || "One Size",
      priceSingle: String(p.sizes[0]?.priceValue ?? 0),
      dimensiSingle: p.sizes[0]?.dimensi || p.dimensi || "Custom",
      priceSmall: String(p.sizes[0]?.priceValue ?? 0),
      priceMedium: String(p.sizes[1]?.priceValue ?? p.sizes[0]?.priceValue ?? 0),
      priceLarge: String(p.sizes[2]?.priceValue ?? p.sizes[0]?.priceValue ?? 0),
      dimensiSmall: p.sizes[0]?.dimensi || "Custom Small",
      dimensiMedium: p.sizes[1]?.dimensi || p.dimensi || "Custom Medium",
      dimensiLarge: p.sizes[2]?.dimensi || "Custom Large",
      leadTime: p.leadTime,
      note: p.note || "*Tersedia opsi custom ukuran",
      desc: p.desc,
      image: p.image,
      gallery: p.gallery.length ? p.gallery : [p.image],
      addons: Array.isArray(p.addons) ? p.addons.map((a) => ({ ...a })) : [],
      colors: Array.isArray(p.colors) ? p.colors.map((c) => ({ ...c })) : [],
      optionGroups: initialGroups,
    });
    dialogRef.current?.showModal();
  };

  const addOptionGroup = () => {
    const id = `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const firstChoiceId = `choice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setForm((prev) => ({
      ...prev,
      optionGroups: [
        ...prev.optionGroups,
        {
          id,
          title: prev.optionGroups.length === 0 ? (isEn ? "Color" : "Warna") : "",
          choices: [{ id: firstChoiceId, name: "", hex: "#8b5a2b", image: "" }],
        },
      ],
    }));
  };

  const updateOptionGroupTitle = (groupId: string, title: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId ? { ...g, title } : g
      ),
    }));
  };

  const removeOptionGroup = (groupId: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.filter((g) => g.id !== groupId),
    }));
    setPreviewGroupChoices((prev) => {
      const next = { ...prev };
      delete next[groupId];
      return next;
    });
  };

  const addOptionChoice = (groupId: string) => {
    const cid = `choice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId
          ? { ...g, choices: [...g.choices, { id: cid, name: "", hex: "#8b5a2b", image: "" }] }
          : g
      ),
    }));
  };

  const updateOptionChoice = (
    groupId: string,
    choiceId: string,
    patch: Partial<Pick<ProductColor, "name" | "hex" | "image">>
  ) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              choices: g.choices.map((c) =>
                c.id === choiceId ? { ...c, ...patch } : c
              ),
            }
          : g
      ),
    }));
  };

  const removeOptionChoice = (groupId: string, choiceId: string) => {
    setForm((prev) => ({
      ...prev,
      optionGroups: prev.optionGroups.map((g) =>
        g.id === groupId
          ? { ...g, choices: g.choices.filter((c) => c.id !== choiceId) }
          : g
      ),
    }));
  };

  const handleOptionChoiceImageUpload = async (
    groupId: string,
    choiceId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast(isEn ? "Please select an image file" : "Pilih file gambar (PNG/JPG/WebP)");
      return;
    }
    try {
      const webpBlob = await convertToWebP(file);
      if (webpBlob.size > MAX_IMAGE_BYTES) {
        showToast(isEn ? "Converted WebP exceeds 1 MB" : "Hasil konversi WebP melebihi 1 MB");
        return;
      }
      let finalUrl = "";
      if (supabase) {
        const path = `colors/opt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.webp`;
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, webpBlob, { contentType: "image/webp", upsert: false });
        if (!upErr) {
          finalUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
        }
      }
      if (!finalUrl) {
        finalUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Gagal membaca gambar"));
          reader.readAsDataURL(webpBlob);
        });
      }
      updateOptionChoice(groupId, choiceId, { image: finalUrl });
      showToast(
        isEn
          ? `Option photo converted to WebP (${Math.round(webpBlob.size / 1024)} KB)`
          : `Foto pilihan diubah ke WebP (${Math.round(webpBlob.size / 1024)} KB)`
      );
    } catch {
      showToast(isEn ? "Failed to upload option photo" : "Gagal memproses foto pilihan");
    }
  };

  const addColorRow = () => {
    const id = `color-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { id, name: "", hex: "#8b5a2b", image: "" }],
    }));
  };

  const updateColorRow = (
    id: string,
    patch: Partial<Pick<ProductColor, "name" | "hex" | "image">>
  ) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleColorImageUpload = async (
    colorId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast(isEn ? "Please select an image file" : "Pilih file gambar (PNG/JPG/WebP)");
      return;
    }
    try {
      const webpBlob = await convertToWebP(file);
      if (webpBlob.size > MAX_IMAGE_BYTES) {
        showToast(isEn ? "Converted WebP exceeds 1 MB" : "Hasil konversi WebP melebihi 1 MB");
        return;
      }
      let finalUrl = "";
      if (supabase) {
        const path = `colors/color-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.webp`;
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, webpBlob, { contentType: "image/webp", upsert: false });
        if (!upErr) {
          finalUrl = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
        }
      }
      if (!finalUrl) {
        finalUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Gagal membaca gambar"));
          reader.readAsDataURL(webpBlob);
        });
      }
      updateColorRow(colorId, { image: finalUrl });
      showToast(
        isEn
          ? `Color photo converted to WebP (${Math.round(webpBlob.size / 1024)} KB)`
          : `Foto warna diubah ke WebP (${Math.round(webpBlob.size / 1024)} KB)`
      );
    } catch {
      showToast(isEn ? "Failed to upload color photo" : "Gagal memproses foto warna");
    }
  };

  const removeColorRow = (id: string) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c.id !== id),
    }));
    setPreviewColorIdx(0);
  };

  const addAddonRow = () => {
    const id = `addon-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setForm((prev) => ({
      ...prev,
      addons: [...prev.addons, { id, label: "", priceValue: 0 }],
    }));
  };

  const updateAddonRow = (
    id: string,
    patch: Partial<Pick<ProductAddon, "label" | "priceValue">>
  ) => {
    setForm((prev) => ({
      ...prev,
      addons: prev.addons.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const removeAddonRow = (id: string) => {
    setForm((prev) => ({
      ...prev,
      addons: prev.addons.filter((a) => a.id !== id),
    }));
    setPreviewAddonIds((prev) => prev.filter((x) => x !== id));
  };

  const togglePreviewAddon = (id: string) => {
    setPreviewAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const catInfo =
      categories.find((c) => c.key === form.category) || categories[0] || CATEGORY_CARDS[0];
    const selectedTile = tiles.find((t) => t.id === form.selectedTileId);
    const tileSubs = selectedTile ? getTileSubcategories(selectedTile) : [];
    const subInfo =
      tileSubs.find((s) => s.key === form.subcategory) ||
      catInfo.subcategories.find((s) => s.key === form.subcategory) ||
      tileSubs[0] ||
      catInfo.subcategories[1] ||
      catInfo.subcategories[0];

    const pSingle = Math.max(0, Number(form.priceSingle) || 0);
    const dimSingle = form.dimensiSingle.trim() || "Custom";
    const lblSingle = form.singleSizeLabel.trim() || "One Size";

    const pSmall = Math.max(0, Number(form.priceSmall) || 0);
    const pMed = Math.max(0, Number(form.priceMedium) || 0);
    const pLarge = Math.max(0, Number(form.priceLarge) || 0);

    const dimSmall = form.dimensiSmall.trim() || "Custom Small";
    const dimMed = form.dimensiMedium.trim() || "Custom Medium";
    const dimLarge = form.dimensiLarge.trim() || "Custom Large";

    const isSingle = form.sizeMode === "single";

    const slug =
      editingId ||
      form.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `produk-${Date.now()}`;

    const cleanedGroups: ProductOptionGroup[] = form.optionGroups
      .map((g) => ({
        id: g.id,
        title: g.title.trim() || (isEn ? "Option" : "Opsi"),
        choices: g.choices
          .map((c) => ({
            id: c.id,
            name: c.name.trim(),
            hex: c.hex || "#8b5a2b",
            ...(c.image?.trim() ? { image: c.image.trim() } : {}),
          }))
          .filter((c) => c.name.length > 0),
      }))
      .filter((g) => g.choices.length > 0);

    const built: Product = {
      id: slug,
      title: form.title.trim(),
      category: form.category,
      subcategory: subInfo.key,
      subcategoryLabel: subInfo.label,
      categoryLabel: catInfo.label,
      shortMaterial: form.shortMaterial.trim() || "Kayu & Rotan",
      material: form.shortMaterial.trim() || "Kayu & Rotan",
      materials: form.shortMaterial
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean),
      finishing: form.finishing.trim() || undefined,
      price: formatRupiah(isSingle ? pSingle : pMed),
      dimensi: isSingle
        ? dimSingle
        : form.dimensiMedium.trim() || form.dimensiSmall.trim() || form.dimensiLarge.trim() || "Custom",
      leadTime: form.leadTime.trim() || "Pre-Order: 2–4 Minggu",
      note: form.note.trim() || "*Tersedia opsi custom ukuran",
      desc:
        form.desc.trim() ||
        "Produk custom buatan workshop Sawah Interior, Kerobokan, Bali.",
      image: form.image.trim() || form.gallery[0] || "/images/decor.jpg",
      gallery:
        form.gallery.length > 0
          ? form.gallery
          : [form.image.trim() || "/images/decor.jpg"],
      alt: form.title.trim(),
      sizes: isSingle
        ? [{ key: "standard", label: lblSingle, priceValue: pSingle, dimensi: dimSingle }]
        : [
            { key: "small", label: "Small", priceValue: pSmall, dimensi: dimSmall },
            { key: "medium", label: "Medium", priceValue: pMed, dimensi: dimMed },
            { key: "large", label: "Large", priceValue: pLarge, dimensi: dimLarge },
          ],
      addons: form.addons
        .map((a) => ({
          id: a.id,
          label: a.label.trim(),
          priceValue: Math.max(0, Number(a.priceValue) || 0),
        }))
        .filter((a) => a.label.length > 0),
      colors: cleanedGroups[0]?.choices || [],
      optionGroups: cleanedGroups,
    };

    if (dbMode === "supabase" && supabase) {
      const row = productToRow(built);
      const { error } = await supabase.from("products").upsert(row);
      if (error) {
        if (
          error.message.includes("addons") ||
          error.message.includes("colors") ||
          error.message.includes("option_groups") ||
          error.message.includes("finishing")
        ) {
          const {
            addons: _omitA,
            colors: _omitC,
            option_groups: _omitOG,
            finishing: _omitF,
            ...rowBase
          } = row;
          const retry = await supabase.from("products").upsert(rowBase);
          if (retry.error) {
            showToast(`Error Supabase: ${retry.error.message}`);
            return;
          }
          showToast(
            isEn
              ? "Saved (run SQL migration update-fitur-baru.sql in Supabase)"
              : "Tersimpan (jalankan SQL update-fitur-baru.sql di Supabase)"
          );
        } else {
          showToast(`Error Supabase: ${error.message}`);
          return;
        }
      }
    }

    const next = editingId
      ? products.map((p) => (p.id === editingId ? built : p))
      : [built, ...products];

    setProducts(next);
    try {
      if (editingId) {
        localStorage.removeItem(`sawah-admin-edit-product-${editingId}`);
      } else {
        localStorage.removeItem(STORAGE_KEY_PRODUCT_DRAFT);
      }
    } catch {
      // Ignore storage errors
    }
    if (!editingId) {
      setHasDraft(false);
    }
    if (dbMode !== "supabase") {
      try {
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
    showToast(
      editingId
        ? isEn
          ? "Product updated"
          : "Produk diperbarui"
        : isEn
          ? "Product added"
          : "Produk ditambahkan"
    );
    dialogRef.current?.close();
  };

  const handleDeleteProduct = async (id: string, title: string) => {
    const ok = window.confirm(
      isEn ? `Delete "${title}"?` : `Hapus produk "${title}"?`
    );
    if (!ok) return;

    if (dbMode === "supabase" && supabase) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        showToast(`Error Supabase: ${error.message}`);
        return;
      }
    }

    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    try {
      if (editingId) {
        localStorage.removeItem(`sawah-admin-edit-product-${editingId}`);
      } else {
        localStorage.removeItem(STORAGE_KEY_PRODUCT_DRAFT);
      }
    } catch {
      // Ignore storage errors
    }
    if (!editingId) {
      setHasDraft(false);
    }
    if (dbMode !== "supabase") {
      try {
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
    showToast(isEn ? "Product deleted" : "Produk dihapus");
  };

  const cycleInquiryStatus = async (id: string) => {
    const current = inquiries.find((i) => i.id === id);
    if (!current) return;
    const nextStatus = STATUS_CYCLE[current.status];

    if (dbMode === "supabase" && supabase) {
      const { error } = await supabase
        .from("inquiries")
        .update({ status: nextStatus })
        .eq("id", id);
      if (error) {
        showToast(`Error Supabase: ${error.message}`);
        return;
      }
    }

    const next = inquiries.map((inq) =>
      inq.id === id ? { ...inq, status: nextStatus } : inq
    );
    setInquiries(next);
    if (dbMode !== "supabase") {
      try {
        localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
  };

  const q = search.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    const matchCat = catFilter === "semua" || p.category === catFilter;
    return matchCat && matchesProductQuery(p, q);
  });

  const totalSubcategories = categories.reduce(
    (sum, c) => sum + c.subcategories.filter((s) => s.key !== "semua").length,
    0
  );
  const openInquiries = inquiries.filter((i) => i.status !== "completed").length;

  const activeCategoryObj =
    categories.find((c) => c.key === form.category) || categories[0] || CATEGORY_CARDS[0];

  const statusLabel = (s: InquiryStatus) => {
    if (isEn) return s === "pending" ? "Pending" : s === "quoted" ? "Quoted" : "Completed";
    return s === "pending" ? "Menunggu" : s === "quoted" ? "Penawaran" : "Selesai";
  };

  const openNewProject = () => {
    setEditingProjectId(null);
    setProjectUploadError("");
    setProjectUploadStatus("");
    const romanList = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    setProjectForm({
      id: "",
      roman: romanList[projectsList.length] || String(projectsList.length + 1),
      title: "",
      type: "",
      scope: "",
      year: String(new Date().getFullYear()),
      image: "/images/hero.jpg",
      alt: "",
    });
    projectDialogRef.current?.showModal();
  };

  const openEditProject = (proj: ProjectItem) => {
    setEditingProjectId(proj.id);
    setProjectUploadError("");
    setProjectUploadStatus("");
    setProjectForm({ ...proj });
    projectDialogRef.current?.showModal();
  };

  const handleProjectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setProjectUploadError("");
    setProjectUploadStatus("");

    if (!file.type.startsWith("image/")) {
      setProjectUploadError(isEn ? "Please select an image file" : "Pilih file gambar (PNG/JPG/WebP)");
      return;
    }

    setProjectUploading(true);
    try {
      const webpBlob = await convertToWebP(file);
      if (webpBlob.size > MAX_IMAGE_BYTES) {
        setProjectUploadError(isEn ? "Converted WebP still exceeds 1 MB" : "Hasil konversi WebP masih melebihi 1 MB");
        return;
      }

      let finalUrl = "";
      if (supabase) {
        const path = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const { error: upErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, webpBlob, { contentType: "image/webp", upsert: false });
        if (!upErr) {
          const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
          finalUrl = data.publicUrl;
        }
      }

      if (!finalUrl) {
        finalUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Gagal membaca data gambar"));
          reader.readAsDataURL(webpBlob);
        });
      }

      setProjectForm((prev) => ({ ...prev, image: finalUrl }));
      setProjectUploadStatus(
        isEn
          ? `Converted to WebP (${Math.round(webpBlob.size / 1024)} KB)`
          : `Berhasil diubah ke WebP (${Math.round(webpBlob.size / 1024)} KB)`
      );
    } catch (err) {
      setProjectUploadError(err instanceof Error ? err.message : "Gagal mengunggah foto");
    } finally {
      setProjectUploading(false);
    }
  };

  const handleSaveProject = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const slug =
      editingProjectId ||
      projectForm.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      `project-${Date.now()}`;

    const built: ProjectItem = {
      id: slug,
      roman: projectForm.roman.trim() || "I",
      title: projectForm.title.trim(),
      type: projectForm.type.trim() || "Custom Interior",
      scope: projectForm.scope.trim(),
      year: projectForm.year.trim() || String(new Date().getFullYear()),
      image: projectForm.image.trim() || "/images/hero.jpg",
      alt: projectForm.alt.trim() || `${projectForm.title.trim()} — Sawah Interior`,
    };

    const next = editingProjectId
      ? projectsList.map((p) => (p.id === editingProjectId ? built : p))
      : [...projectsList, built];

    if (dbMode === "supabase" && supabase) {
      const { error } = await supabase.from("projects").upsert(built);
      if (error) {
        showToast(
          isEn
            ? `Saved locally (run SQL for projects table: ${error.message})`
            : `Tersimpan lokal (jalankan SQL tabel projects di Supabase)`
        );
      }
    }

    setProjectsList(next);
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    showToast(
      editingProjectId
        ? isEn
          ? "Project updated"
          : "Project diperbarui"
        : isEn
          ? "Project added"
          : "Project ditambahkan"
    );
    projectDialogRef.current?.close();
  };

  const handleDeleteProject = async (id: string, title: string) => {
    const ok = window.confirm(
      isEn ? `Delete project "${title}"?` : `Hapus project "${title}"?`
    );
    if (!ok) return;

    if (dbMode === "supabase" && supabase) {
      await supabase.from("projects").delete().eq("id", id);
    }

    const next = projectsList.filter((p) => p.id !== id);
    setProjectsList(next);
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    showToast(isEn ? "Project deleted" : "Project dihapus");
  };

  useEffect(() => {
    if (tab !== "overview" || heroBg.images.length <= 1 || heroBg.useVideo) return;
    const ms = Math.max(2, heroBg.intervalSec || 5) * 1000;
    const timer = window.setInterval(() => {
      setHeroPreviewIdx((prev) => (prev + 1) % heroBg.images.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [tab, heroBg.images.length, heroBg.intervalSec, heroBg.useVideo]);

  const handleHeroBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setHeroUploadError("");
    setHeroUploadStatus("");

    setHeroUploading(true);
    try {
      const addedUrls: string[] = [];
      let totalKb = 0;

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          setHeroUploadError(isEn ? "Please select image files only" : "Pilih file gambar (PNG/JPG/WebP)");
          continue;
        }

        const webpBlob = await convertToWebP(file);
        if (webpBlob.size > MAX_IMAGE_BYTES) {
          setHeroUploadError(isEn ? "Converted WebP still exceeds 1 MB" : "Hasil konversi WebP masih melebihi 1 MB");
          continue;
        }

        totalKb += Math.round(webpBlob.size / 1024);
        let finalUrl = "";
        if (supabase) {
          const path = `hero/hero-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.webp`;
          const { error: upErr } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(path, webpBlob, { contentType: "image/webp", upsert: false });
          if (!upErr) {
            const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
            finalUrl = data.publicUrl;
          }
        }

        if (!finalUrl) {
          finalUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.onerror = () => reject(new Error("Gagal membaca data gambar"));
            reader.readAsDataURL(webpBlob);
          });
        }

        addedUrls.push(finalUrl);
      }

      if (addedUrls.length > 0) {
        setHeroBg((prev) => {
          const isOnlyDefault =
            prev.images.length === 1 && prev.images[0] === DEFAULT_HERO_BG.image;
          const nextImages = isOnlyDefault
            ? addedUrls
            : [...prev.images, ...addedUrls];
          return {
            ...prev,
            image: nextImages[0],
            images: nextImages,
            useVideo: false,
          };
        });
        setHeroUploadStatus(
          isEn
            ? `Added ${addedUrls.length} WebP image(s) (${totalKb} KB total)`
            : `Berhasil menambahkan ${addedUrls.length} foto WebP (${totalKb} KB)`
        );
      }
    } catch (err) {
      setHeroUploadError(err instanceof Error ? err.message : "Gagal memproses foto background");
    } finally {
      setHeroUploading(false);
    }
  };

  const addHeroUrl = () => {
    const clean = newHeroUrl.trim();
    if (!clean) return;
    setHeroBg((prev) => {
      const nextImages = prev.images.includes(clean)
        ? prev.images
        : [...prev.images, clean];
      return {
        ...prev,
        image: nextImages[0],
        images: nextImages,
        useVideo: false,
      };
    });
    setNewHeroUrl("");
  };

  const removeHeroImage = (src: string) => {
    setHeroBg((prev) => {
      const filtered = prev.images.filter((item) => item !== src);
      const nextImages = filtered.length > 0 ? filtered : [DEFAULT_HERO_BG.image];
      return {
        ...prev,
        image: nextImages[0],
        images: nextImages,
      };
    });
    setHeroPreviewIdx(0);
  };

  const handleSaveHeroBg = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = normalizeHeroBg({
      ...heroBg,
      image: heroBg.images[0] || heroBg.image.trim() || DEFAULT_HERO_BG.image,
      position: `${heroPos.x}% ${heroPos.y}%`,
    });
    setHeroBg(payload);

    if (dbMode === "supabase" && supabase) {
      const { error } = await supabase.from("site_settings").upsert({
        key: "hero_bg",
        value: payload,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        showToast(
          isEn
            ? "Saved locally (run SQL for site_settings table)"
            : "Tersimpan lokal (jalankan SQL tabel site_settings di Supabase)"
        );
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY_HERO_BG, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
    showToast(isEn ? "Home background updated" : "Background halaman utama diperbarui");
  };

  const handleResetHeroBg = async () => {
    setHeroBg(DEFAULT_HERO_BG);
    setHeroPos({ x: 50, y: 50 });
    setHeroPreviewIdx(0);
    setHeroUploadError("");
    setHeroUploadStatus("");
    if (dbMode === "supabase" && supabase) {
      await supabase.from("site_settings").upsert({
        key: "hero_bg",
        value: DEFAULT_HERO_BG,
        updated_at: new Date().toISOString(),
      });
    }
    try {
      localStorage.setItem(STORAGE_KEY_HERO_BG, JSON.stringify(DEFAULT_HERO_BG));
    } catch {
      // Ignore storage errors
    }
    showToast(isEn ? "Reset to default background" : "Dikembalikan ke background bawaan");
  };

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link href="/" aria-label="Sawah Interior">
            <img
              src="/images/logo.webp"
              alt="Sawah Interior"
              className="brand-logo admin-logo"
              width={160}
              height={48}
            />
          </Link>
          <span className="admin-badge">Admin</span>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {(
            [
              {
                id: "overview",
                label: isEn ? "Dashboard" : "Ringkasan",
                icon: (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                ),
              },
              {
                id: "products",
                label: isEn ? "Products" : "Produk",
                icon: (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                    <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
                  </svg>
                ),
              },
              {
                id: "categories",
                label: isEn ? "Categories" : "Kategori",
                icon: (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                ),
              },
              {
                id: "projects",
                label: "Our Project",
                icon: (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                ),
              },
              {
                id: "inquiries",
                label: isEn ? "Inquiries" : "Pesanan WA",
                icon: (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                ),
              },
              {
                id: "invoice",
                label: isEn ? "Invoice / Receipt" : "Buat Invoice",
                icon: (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                  </svg>
                ),
              },
            ] as { id: Tab; label: string; icon: React.ReactNode }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-btn${tab === item.id ? " is-active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              <span className="admin-nav-label">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.id === "inquiries" && openInquiries > 0 && (
                <span className="admin-count-pill">{openInquiries}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-foot" style={{ display: "grid", gap: "0.75rem" }}>
          <Link href="/" className="link-btn">
            &larr; {isEn ? "View Store" : "Lihat Toko"}
          </Link>
          <button
            type="button"
            className="link-btn admin-delete-btn"
            style={{ justifySelf: "start" }}
            onClick={() => supabase?.auth.signOut()}
          >
            {isEn ? "Sign Out" : "Keluar"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="eyebrow admin-eyebrow">
              {isEn ? "Workshop Panel · Kerobokan, Bali" : "Panel Workshop · Kerobokan, Bali"}
            </p>
            <h1>
              {tab === "overview" && (isEn ? "Dashboard Overview" : "Ringkasan Toko")}
              {tab === "products" && (isEn ? "Products Manager" : "Kelola Produk")}
              {tab === "categories" && (isEn ? "Categories Archive" : "Arsip Kategori")}
              {tab === "projects" && (isEn ? "Our Project Portfolio" : "Kelola Our Project")}
              {tab === "inquiries" && (isEn ? "Customer Inquiries" : "Pesanan & Pertanyaan")}
              {tab === "invoice" && (isEn ? "Invoice Generator" : "Buat Invoice / Nota")}
            </h1>
          </div>

          <div className="header-actions">
            <span
              className={`status-pill ${
                dbMode === "supabase" ? "status-completed" : "status-pending"
              }`}
            >
              {dbMode === "loading"
                ? "Checking DB…"
                : dbMode === "supabase"
                  ? "Supabase Live"
                  : "Local (Run SQL)"}
            </span>
            <LangToggle />
            <ThemeToggle />
          </div>
        </header>

        {toast && (
          <p className="admin-toast" role="status" aria-live="polite">
            {toast}
          </p>
        )}

        {/* TAB: OVERVIEW */}
        {tab === "overview" && (
          <div className="admin-content">
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <span className="admin-stat-label">
                  {isEn ? "Total Products" : "Total Produk"}
                </span>
                <strong className="admin-stat-value">{products.length}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">
                  {isEn ? "Categories" : "Kategori Utama"}
                </span>
                <strong className="admin-stat-value">{categories.length}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">
                  {isEn ? "Sub-Categories" : "Sub-Kategori"}
                </span>
                <strong className="admin-stat-value">{totalSubcategories}</strong>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-label">
                  {isEn ? "Open Inquiries" : "Pesanan Aktif"}
                </span>
                <strong className="admin-stat-value">{openInquiries}</strong>
              </div>
            </div>

            <div className="admin-overview-grid">
              <section className="admin-panel">
                <div className="admin-panel-head">
                  <h2>{isEn ? "Recent Inquiries" : "Pesanan Terbaru"}</h2>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setTab("inquiries")}
                  >
                    {isEn ? "View all" : "Lihat semua"}
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>{isEn ? "Client" : "Klien"}</th>
                        <th>{isEn ? "Product" : "Produk"}</th>
                        <th>{isEn ? "Size" : "Ukuran"}</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.slice(0, 4).map((inq) => (
                        <tr key={inq.id}>
                          <td>
                            <strong>{inq.customer}</strong>
                            <span className="admin-cell-sub">{inq.date}</span>
                          </td>
                          <td>
                            {inq.product} &times; {inq.qty}
                          </td>
                          <td>{inq.size}</td>
                          <td>
                            <button
                              type="button"
                              className={`status-pill status-${inq.status}`}
                              onClick={() => cycleInquiryStatus(inq.id)}
                              title={isEn ? "Click to change status" : "Klik untuk ubah status"}
                            >
                              {statusLabel(inq.status)}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="admin-panel">
                <div className="admin-panel-head">
                  <h2>{isEn ? "Products by Category" : "Produk per Kategori"}</h2>
                </div>
                <ul className="admin-bar-list">
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.category === cat.key).length;
                    const pct = products.length
                      ? Math.round((count / products.length) * 100)
                      : 0;
                    return (
                      <li key={cat.key}>
                        <div className="admin-bar-meta">
                          <span>
                            {cat.roman}. {cat.label}
                          </span>
                          <strong>{count}</strong>
                        </div>
                        <div className="admin-bar-track">
                          <div
                            className="admin-bar-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="admin-demo-note">
                  {dbMode === "supabase"
                    ? isEn
                      ? "Connected to Supabase database."
                      : "Terhubung langsung ke database Supabase."
                    : isEn
                      ? "Run supabase/schema.sql in Supabase SQL Editor to go live."
                      : "Jalankan supabase/schema.sql di SQL Editor Supabase agar tersimpan ke database."}
                </p>
              </section>
            </div>

            {/* Hero Background Settings Panel */}
            <section className="admin-panel" style={{ marginTop: "1.5rem" }}>
              <div className="admin-panel-head">
                <h2>
                  {isEn
                    ? "Home Page Background (Hero)"
                    : "Pengaturan Background Halaman Utama (Hero)"}
                </h2>
                <button
                  type="button"
                  className="link-btn"
                  onClick={handleResetHeroBg}
                >
                  {isEn ? "Reset Default" : "Reset Bawaan"}
                </button>
              </div>

              <form className="admin-hero-bg-grid" onSubmit={handleSaveHeroBg}>
                <div className="admin-hero-preview-col">
                  <div className="admin-hero-preview-box">
                    {heroBg.images.map((src, idx) => {
                      const active = idx === heroPreviewIdx % heroBg.images.length;
                      const slidePos =
                        active
                          ? `${heroPos.x}% ${heroPos.y}%`
                          : heroBg.positions?.[idx] || heroBg.position || "50% 50%";
                      return (
                        <div
                          key={`${src.slice(0, 24)}-${idx}`}
                          className={`admin-hero-preview-bg hero-slide${active ? " is-active" : ""}`}
                          data-transition={heroBg.transition}
                          style={{
                            backgroundImage: `url('${src}')`,
                            backgroundPosition: slidePos,
                          }}
                        />
                      );
                    })}
                    <div
                      className="admin-hero-preview-veil"
                      style={{
                        background: `rgba(16, 12, 10, ${heroBg.overlayOpacity})`,
                      }}
                    />
                    <div className="admin-hero-preview-content">
                      <img
                        src="/images/logo.webp"
                        alt="Sawah Interior"
                        style={{ width: "160px", height: "auto", filter: "brightness(0) invert(1)" }}
                      />
                      <p>CUSTOM LIGHTING &amp; FURNITURE. NATURAL MATERIALS.</p>
                    </div>
                  </div>

                  {heroBg.images.length > 0 && (
                    <div className="admin-thumb-grid">
                      {heroBg.images.map((src, idx) => {
                        const isActive = idx === heroPreviewIdx % heroBg.images.length;
                        return (
                          <div
                            key={`${src.slice(0, 32)}-${idx}`}
                            className={`admin-thumb-item${isActive ? " is-main" : ""}`}
                            onClick={() => {
                              setHeroPreviewIdx(idx);
                              setHeroPos(parsePos(heroBg.positions?.[idx] || heroBg.position));
                            }}
                            style={{ cursor: "pointer" }}
                          >
                            <img src={src} alt={`Hero ${idx + 1}`} />
                            {heroBg.images.length > 1 && (
                              <button
                                type="button"
                                className="admin-thumb-remove"
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  removeHeroImage(src);
                                }}
                                aria-label={isEn ? "Remove background" : "Hapus background"}
                              >
                                &times;
                              </button>
                            )}
                            <span className="admin-thumb-badge">#{idx + 1}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {heroBg.images.length > 0 && (
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          const idx = heroPreviewIdx % heroBg.images.length;
                          const src = heroBg.images[idx];
                          if (src) openCropper(src, "hero", 16 / 9, idx);
                        }}
                      >
                        {isEn
                          ? `Crop / Adjust Photo #${(heroPreviewIdx % heroBg.images.length) + 1}`
                          : `Potong / Atur Foto #${(heroPreviewIdx % heroBg.images.length) + 1}`}
                      </button>
                    </div>
                  )}
                </div>

                <div className="admin-product-fields">
                  <div className="field">
                    <span>
                      {isEn
                        ? "Upload Background Photos (Multi-select · Auto WebP · Max 1 MB)"
                        : "Upload Foto Background (Bisa Lebih Dari 1 · Otomatis WebP · Maks 1 MB)"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleHeroBgUpload}
                      disabled={heroUploading}
                      className="admin-file-input"
                    />
                    {heroUploadError && (
                      <p className="admin-upload-error" role="alert">
                        {heroUploadError}
                      </p>
                    )}
                    {heroUploadStatus && (
                      <p className="admin-upload-ok" role="status">
                        {heroUploadStatus}
                      </p>
                    )}
                  </div>

                  <div className="admin-url-add">
                    <input
                      value={newHeroUrl}
                      onChange={(e) => setNewHeroUrl(e.target.value)}
                      placeholder={
                        isEn
                          ? "Or paste image URL / path…"
                          : "Atau tempel URL / path foto…"
                      }
                      aria-label="Add hero image URL"
                    />
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={addHeroUrl}
                    >
                      {isEn ? "Add" : "Tambah"}
                    </button>
                  </div>

                  <div className="admin-form-grid">
                    <label className="field">
                      <span>
                        {isEn ? "Switch Animation" : "Animasi Perpindahan"}
                      </span>
                      <select
                        value={heroBg.transition}
                        onChange={(e) =>
                          setHeroBg((prev) => ({
                            ...prev,
                            transition: e.target.value as HeroTransitionType,
                          }))
                        }
                      >
                        <option value="fade">
                          {isEn ? "Fade (Smooth Crossfade)" : "Fade (Halus / Crossfade)"}
                        </option>
                        <option value="slide">
                          {isEn ? "Slide (Horizontal)" : "Slide (Geser Samping)"}
                        </option>
                        <option value="zoom-fade">
                          {isEn ? "Zoom Fade (Gentle Dissolve)" : "Zoom Fade (Halus + Sedikit Zoom)"}
                        </option>
                        <option value="none">
                          {isEn ? "None (Instant Cut)" : "Tanpa Animasi (Langsung Ganti)"}
                        </option>
                      </select>
                    </label>

                    <label className="field">
                      <span>
                        {isEn ? "Switch Interval (seconds)" : "Durasi Ganti (detik)"}
                      </span>
                      <input
                        type="number"
                        min={2}
                        max={30}
                        value={heroBg.intervalSec}
                        onChange={(e) =>
                          setHeroBg((prev) => ({
                            ...prev,
                            intervalSec: Math.max(2, Number(e.target.value) || 5),
                          }))
                        }
                      />
                    </label>
                  </div>

                  <div className="admin-form-grid">
                    <label className="field">
                      <span>
                        {isEn ? `Horizontal Focus (${heroPos.x}%)` : `Posisi Horizontal (${heroPos.x}%)`}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={heroPos.x}
                        onChange={(e) => {
                          const nextX = Number(e.target.value);
                          setHeroPos((prev) => ({ ...prev, x: nextX }));
                          const idx = heroPreviewIdx % Math.max(1, heroBg.images.length);
                          setHeroBg((prev) => {
                            const nextPos = prev.images.map(
                              (_, i) => prev.positions?.[i] || prev.position || "50% 50%"
                            );
                            nextPos[idx] = `${nextX}% ${heroPos.y}%`;
                            return { ...prev, positions: nextPos };
                          });
                        }}
                      />
                    </label>

                    <label className="field">
                      <span>
                        {isEn ? `Vertical Focus (${heroPos.y}%)` : `Posisi Vertikal (${heroPos.y}%)`}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={heroPos.y}
                        onChange={(e) => {
                          const nextY = Number(e.target.value);
                          setHeroPos((prev) => ({ ...prev, y: nextY }));
                          const idx = heroPreviewIdx % Math.max(1, heroBg.images.length);
                          setHeroBg((prev) => {
                            const nextPos = prev.images.map(
                              (_, i) => prev.positions?.[i] || prev.position || "50% 50%"
                            );
                            nextPos[idx] = `${heroPos.x}% ${nextY}%`;
                            return { ...prev, positions: nextPos };
                          });
                        }}
                      />
                    </label>
                  </div>

                  <label className="field">
                    <span>
                      {isEn
                        ? `Dark Overlay (${Math.round(heroBg.overlayOpacity * 100)}%)`
                        : `Kegelapan Overlay (${Math.round(heroBg.overlayOpacity * 100)}%)`}
                    </span>
                    <input
                      type="range"
                      min={0.1}
                      max={0.8}
                      step={0.05}
                      value={heroBg.overlayOpacity}
                      onChange={(e) =>
                        setHeroBg((prev) => ({
                          ...prev,
                          overlayOpacity: Number(e.target.value),
                        }))
                      }
                    />
                  </label>

                  <label className="admin-checkbox-row">
                    <input
                      type="checkbox"
                      checked={heroBg.useVideo}
                      onChange={(e) =>
                        setHeroBg((prev) => ({ ...prev, useVideo: e.target.checked }))
                      }
                    />
                    <span>
                      {isEn
                        ? "Use default looping video (scenic.mp4) when available"
                        : "Gunakan video bawaan (scenic.mp4) jika tersedia"}
                    </span>
                  </label>

                  <div className="admin-form-actions" style={{ justifyContent: "flex-start" }}>
                    <button type="submit" className="btn btn-primary">
                      {isEn ? "Save Background" : "Simpan Background"}
                    </button>
                  </div>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {tab === "products" && (
          <div className="admin-content">
            <div className="admin-toolbar">
              <div className="admin-toolbar-left">
                <div className="search-wrap" role="search">
                  <svg
                    className="search-icon"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                  </svg>
                  <input
                    type="search"
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={isEn ? "Search product…" : "Cari produk…"}
                  />
                </div>

                <select
                  className="admin-select"
                  value={catFilter}
                  onChange={(e) =>
                    setCatFilter(e.target.value as "semua" | CategorySlug)
                  }
                  aria-label="Filter category"
                >
                  <option value="semua">{isEn ? "All Categories" : "Semua Kategori"}</option>
                  {categories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={openNewProduct}
              >
                + {isEn ? "Add Product" : "Tambah Produk"}
              </button>
            </div>

            <div className="admin-panel">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{isEn ? "Product" : "Produk"}</th>
                      <th>{isEn ? "Category" : "Kategori"}</th>
                      <th>{isEn ? "Price (M)" : "Harga (M)"}</th>
                      <th>{isEn ? "Lead Time" : "Estimasi"}</th>
                      <th>{isEn ? "Actions" : "Aksi"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="admin-prod-cell">
                            <img
                              src={p.image}
                              alt=""
                              width={44}
                              height={44}
                              className="admin-thumb"
                            />
                            <div>
                              <strong>{p.title}</strong>
                              <span className="admin-cell-sub">
                                {p.shortMaterial}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          {p.categoryLabel}
                          <span className="admin-cell-sub">
                            {p.subcategoryLabel}
                          </span>
                        </td>
                        <td>{p.price}</td>
                        <td>{p.leadTime}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="link-btn"
                              onClick={() => openEditProduct(p)}
                            >
                              {isEn ? "Edit" : "Ubah"}
                            </button>
                            <button
                              type="button"
                              className="link-btn admin-delete-btn"
                              onClick={() => handleDeleteProduct(p.id, p.title)}
                            >
                              {isEn ? "Delete" : "Hapus"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === "categories" && (
          <div className="admin-content">
            {/* Landing Page 8-Card Collections (LIGHTING & OBJECT) */}
            <div className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <h2>
                    {isEn
                      ? "Landing Page Cards (Lighting & Object)"
                      : "Kartu Halaman Utama (Lighting & Object)"}
                  </h2>
                  <p className="admin-demo-note" style={{ margin: "0.25rem 0 0" }}>
                    {isEn
                      ? "Edit the 8 category cards displayed on the home page."
                      : "Ubah foto, judul, atau link untuk 8 kartu koleksi di halaman utama."}
                  </p>
                </div>
              </div>

              <div className="admin-tile-grid">
                {tiles.map((tile) => {
                  const tileSubs = getTileSubcategories(tile);
                  return (
                    <div key={tile.id} className="admin-tile-card">
                      <div className="admin-tile-media">
                        <img
                          src={tile.image}
                          alt={tile.title}
                          style={{ objectPosition: tile.imagePosition || "50% 50%" }}
                        />
                      </div>
                      <div className="admin-tile-body">
                        <span className="eyebrow" style={{ marginBottom: "0.2rem" }}>
                          {tile.group}
                        </span>
                        <strong>{tile.title}</strong>
                        {tileSubs.length > 0 && (
                          <div className="admin-tag-row" style={{ marginTop: "0.35rem" }}>
                            {tileSubs.map((sub) => (
                              <span key={sub.key} className="admin-tag">
                                {sub.label}
                              </span>
                            ))}
                          </div>
                        )}
                        <button
                          type="button"
                          className="link-btn"
                          style={{ justifySelf: "start", marginTop: "0.45rem" }}
                          onClick={() => openTileEditor(tile)}
                        >
                          {isEn
                            ? "Edit Photo / Title / Sub-Category"
                            : "Ubah Foto / Judul / Sub-Kategori"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: OUR PROJECT */}
        {tab === "projects" && (
          <div className="admin-content">
            <div className="admin-toolbar">
              <p className="admin-cat-note" style={{ margin: 0 }}>
                {isEn
                  ? "Projects managed here appear on both the Home Page strip and the /project portfolio page."
                  : "Project yang ditambahkan atau diubah di sini otomatis tampil di halaman Home dan halaman Our Project (/project)."}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={openNewProject}
              >
                + {isEn ? "Add Project" : "Tambah Project"}
              </button>
            </div>

            <div className="admin-cat-grid">
              {projectsList.map((proj) => (
                <article key={proj.id} className="admin-cat-card">
                  <div className="admin-cat-media">
                    <img
                      src={proj.image || "/images/hero.jpg"}
                      alt={proj.alt || proj.title}
                    />
                  </div>
                  <div className="admin-cat-body">
                    <p className="eyebrow">
                      No. {proj.roman} &middot; {proj.type} &middot; {proj.year}
                    </p>
                    <h3>{proj.title}</h3>
                    <p>{proj.scope}</p>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => openEditProject(proj)}
                      >
                        {isEn ? "Edit" : "Ubah"}
                      </button>
                      <button
                        type="button"
                        className="link-btn admin-delete-btn"
                        onClick={() => handleDeleteProject(proj.id, proj.title)}
                      >
                        {isEn ? "Delete" : "Hapus"}
                      </button>
                      <Link href="/project" className="link-btn">
                        {isEn ? "View →" : "Lihat →"}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB: INQUIRIES */}
        {tab === "inquiries" && (
          <div className="admin-content">
            <div className="admin-panel">
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>{isEn ? "Client" : "Klien"}</th>
                      <th>{isEn ? "Product & Note" : "Produk & Catatan"}</th>
                      <th>Status</th>
                      <th>WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td>{inq.id}</td>
                        <td>
                          <strong>{inq.customer}</strong>
                          <span className="admin-cell-sub">{inq.date}</span>
                        </td>
                        <td>
                          <strong>
                            {inq.product} ({inq.size} &times; {inq.qty})
                          </strong>
                          <span className="admin-cell-sub">{inq.note}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`status-pill status-${inq.status}`}
                            onClick={() => cycleInquiryStatus(inq.id)}
                          >
                            {statusLabel(inq.status)}
                          </button>
                        </td>
                        <td>
                          <a
                            href={`https://wa.me/${inq.phone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-btn"
                          >
                            {isEn ? "Reply" : "Balas"}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {/* TAB: INVOICE */}
        {tab === "invoice" && (
          <div className="admin-content">
            <InvoiceBuilder products={products} isEn={isEn} />
          </div>
        )}
      </div>

      {/* Native <dialog> Add/Edit Product Modal */}
      <dialog
        ref={dialogRef}
        className="product-dialog admin-dialog admin-product-dialog"
        aria-labelledby="admin-dialog-title"
        onCancel={(e) => e.preventDefault()}
      >
        <form className="admin-form" onSubmit={handleSaveProduct}>
          <div className="admin-panel-head">
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <h2 id="admin-dialog-title">
                {editingId
                  ? isEn
                    ? "Edit Product"
                    : "Ubah Produk"
                  : isEn
                    ? "Add New Product"
                    : "Tambah Produk Baru"}
              </h2>
              {!editingId && hasDraft && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: "0.25rem 0.65rem", fontSize: "0.74rem" }}
                  onClick={resetProductDraft}
                >
                  {isEn ? "Clear Draft" : "Reset Draft"}
                </button>
              )}
            </div>
            <button
              type="button"
              className="dialog-close"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
            >
              &times;
            </button>
          </div>

          <div className="admin-product-layout">
            {/* Left column: Form inputs */}
            <div className="admin-product-fields">
              <div className="admin-form-grid">
                <label className="field">
                  <span>{isEn ? "Product Name" : "Nama Produk"}</span>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder={isEn ? "e.g. Rattan Pendant Lamp" : "Contoh: Lampu Gantung Rotan"}
                  />
                </label>

                <label className="field">
                  <span>{isEn ? "Material" : "Material"}</span>
                  <input
                    required
                    value={form.shortMaterial}
                    onChange={(e) =>
                      setForm({ ...form, shortMaterial: e.target.value })
                    }
                    placeholder="Kayu, Rotan, Linen"
                  />
                </label>

                <label className="field">
                  <span>{isEn ? "Finishing (Optional)" : "Finishing (Opsional)"}</span>
                  <input
                    value={form.finishing}
                    onChange={(e) =>
                      setForm({ ...form, finishing: e.target.value })
                    }
                    placeholder="Natural Matte / Clear Coat"
                  />
                </label>

                <label className="field">
                  <span>{isEn ? "Category" : "Kategori"}</span>
                  <select
                    value={
                      form.selectedTileId ||
                      tiles.find(
                        (t) =>
                          getCategoryKeyFromTile(t) === form.category &&
                          getTileSubcategories(t).some((s) => s.key === form.subcategory)
                      )?.id ||
                      tiles.find((t) => getCategoryKeyFromTile(t) === form.category)?.id ||
                      tiles[0]?.id ||
                      ""
                    }
                    onChange={(e) => {
                      const chosen = tiles.find((t) => t.id === e.target.value);
                      if (!chosen) return;
                      const nextCat = getCategoryKeyFromTile(chosen);
                      const tileSubs = getTileSubcategories(chosen);
                      const catInfo =
                        categories.find((c) => c.key === nextCat) ||
                        CATEGORY_CARDS.find((c) => c.key === nextCat);
                      const nextSub =
                        tileSubs[0]?.key ||
                        catInfo?.subcategories.find((s) => s.key !== "semua")?.key ||
                        "semua";
                      setForm({
                        ...form,
                        selectedTileId: chosen.id,
                        category: nextCat,
                        subcategory: nextSub,
                      });
                    }}
                  >
                    {tiles.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>{isEn ? "Sub-Category" : "Sub-Kategori"}</span>
                  <select
                    value={form.subcategory}
                    onChange={(e) =>
                      setForm({ ...form, subcategory: e.target.value })
                    }
                  >
                    {(() => {
                      const chosenTile =
                        tiles.find((t) => t.id === form.selectedTileId) ||
                        tiles.find((t) => getCategoryKeyFromTile(t) === form.category);
                      const tileSubs = chosenTile ? getTileSubcategories(chosenTile) : [];
                      const list =
                        tileSubs.length > 0
                          ? tileSubs
                          : activeCategoryObj.subcategories.filter((s) => s.key !== "semua");
                      return list.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ));
                    })()}
                  </select>
                </label>

                <label className="field">
                  <span>{isEn ? "Lead Time" : "Estimasi Pre-Order"}</span>
                  <input
                    value={form.leadTime}
                    onChange={(e) => setForm({ ...form, leadTime: e.target.value })}
                    placeholder="Pre-Order: 2–4 Minggu"
                  />
                </label>

                <label className="field">
                  <span>{isEn ? "Custom Note" : "Catatan Kustom"}</span>
                  <input
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder="*Tersedia opsi custom ukuran"
                  />
                </label>
              </div>

              {/* Size & Price Matrix (3 Sizes or 1 Size Only) */}
              <div className="admin-sizes-box">
                <div className="admin-addons-head">
                  <span className="admin-sizes-heading">
                    {isEn
                      ? "Sizes, Dimensions & Prices"
                      : "Ukuran, Dimensi & Harga"}
                  </span>
                  <div className="admin-preview-tabs">
                    <button
                      type="button"
                      className={`admin-preview-tab${form.sizeMode === "multi" ? " is-active" : ""}`}
                      onClick={() => setForm({ ...form, sizeMode: "multi" })}
                    >
                      {isEn ? "3 Sizes (S/M/L)" : "3 Ukuran (S/M/L)"}
                    </button>
                    <button
                      type="button"
                      className={`admin-preview-tab${form.sizeMode === "single" ? " is-active" : ""}`}
                      onClick={() => setForm({ ...form, sizeMode: "single" })}
                    >
                      {isEn ? "1 Size Only" : "1 Ukuran Saja"}
                    </button>
                  </div>
                </div>

                {form.sizeMode === "single" ? (
                  <div className="admin-size-row admin-size-row-single">
                    <label className="field">
                      <span>{isEn ? "Size Label" : "Label Ukuran"}</span>
                      <input
                        required
                        value={form.singleSizeLabel}
                        onChange={(e) =>
                          setForm({ ...form, singleSizeLabel: e.target.value })
                        }
                        placeholder="One Size"
                      />
                    </label>
                    <label className="field">
                      <span>{isEn ? "Price (Rp)" : "Harga (Rp)"}</span>
                      <input
                        type="number"
                        required
                        min={0}
                        value={form.priceSingle}
                        onChange={(e) =>
                          setForm({ ...form, priceSingle: e.target.value })
                        }
                      />
                    </label>
                    <label className="field">
                      <span>{isEn ? "Dimensions (cm)" : "Ukuran / Dimensi"}</span>
                      <input
                        required
                        value={form.dimensiSingle}
                        onChange={(e) =>
                          setForm({ ...form, dimensiSingle: e.target.value })
                        }
                        placeholder="Ø 45 × T 55 cm"
                      />
                    </label>
                  </div>
                ) : (
                  <>
                <div className="admin-size-row">
                  <span className="admin-size-badge">Small</span>
                  <label className="field">
                    <span>{isEn ? "Price (Rp)" : "Harga (Rp)"}</span>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.priceSmall}
                      onChange={(e) =>
                        setForm({ ...form, priceSmall: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>{isEn ? "Dimensions (cm)" : "Ukuran / Dimensi"}</span>
                    <input
                      required
                      value={form.dimensiSmall}
                      onChange={(e) =>
                        setForm({ ...form, dimensiSmall: e.target.value })
                      }
                      placeholder="Ø 35 × T 40 cm"
                    />
                  </label>
                </div>

                <div className="admin-size-row">
                  <span className="admin-size-badge">Medium</span>
                  <label className="field">
                    <span>{isEn ? "Price (Rp)" : "Harga (Rp)"}</span>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.priceMedium}
                      onChange={(e) =>
                        setForm({ ...form, priceMedium: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>{isEn ? "Dimensions (cm)" : "Ukuran / Dimensi"}</span>
                    <input
                      required
                      value={form.dimensiMedium}
                      onChange={(e) =>
                        setForm({ ...form, dimensiMedium: e.target.value })
                      }
                      placeholder="Ø 45 × T 55 cm"
                    />
                  </label>
                </div>

                <div className="admin-size-row">
                  <span className="admin-size-badge">Large</span>
                  <label className="field">
                    <span>{isEn ? "Price (Rp)" : "Harga (Rp)"}</span>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.priceLarge}
                      onChange={(e) =>
                        setForm({ ...form, priceLarge: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>{isEn ? "Dimensions (cm)" : "Ukuran / Dimensi"}</span>
                    <input
                      required
                      value={form.dimensiLarge}
                      onChange={(e) =>
                        setForm({ ...form, dimensiLarge: e.target.value })
                      }
                      placeholder="Ø 60 × T 70 cm"
                    />
                  </label>
                </div>
                  </>
                )}
              </div>

              {/* Custom Add-Ons Editor */}
              <div className="admin-addons-box">
                <div className="admin-addons-head">
                  <span className="admin-sizes-heading">
                    {isEn ? "Add-Ons (Optional · Customizable)" : "Add-On Tambahan (Opsional · Bisa Diedit)"}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost admin-addon-add-btn"
                    onClick={addAddonRow}
                  >
                    + {isEn ? "Add Add-On" : "Tambah Add-On"}
                  </button>
                </div>

                {form.addons.length === 0 ? (
                  <p className="admin-addons-empty">
                    {isEn
                      ? "No add-ons yet. Click + Add Add-On to create custom options (e.g. Brass Cable & Fitting, Extra Linen Cushion)."
                      : "Belum ada add-on. Klik + Tambah Add-On untuk membuat opsi tambahan sendiri (mis. Fitting & Kabel Kuningan, Bantalan Extra)."}
                  </p>
                ) : (
                  <div className="admin-addons-list">
                    {form.addons.map((addon, idx) => (
                      <div key={addon.id} className="admin-addon-row">
                        <label className="field">
                          <span>
                            {isEn ? `Add-On #${idx + 1}` : `Nama Add-On #${idx + 1}`}
                          </span>
                          <input
                            value={addon.label}
                            onChange={(e) =>
                              updateAddonRow(addon.id, { label: e.target.value })
                            }
                            placeholder={
                              isEn
                                ? "e.g. Brass Fitting & Cable"
                                : "Contoh: Kabel & Fitting Kuningan"
                            }
                          />
                        </label>
                        <label className="field">
                          <span>{isEn ? "Extra Price (Rp)" : "Harga Tambahan (Rp)"}</span>
                          <input
                            type="number"
                            min={0}
                            value={addon.priceValue}
                            onChange={(e) =>
                              updateAddonRow(addon.id, {
                                priceValue: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                          />
                        </label>
                        <button
                          type="button"
                          className="admin-addon-remove"
                          onClick={() => removeAddonRow(addon.id)}
                          aria-label={isEn ? "Remove add-on" : "Hapus add-on"}
                          title={isEn ? "Remove add-on" : "Hapus add-on"}
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Option Groups Editor (e.g. Color, Lampshade, Cord) */}
              <div className="admin-addons-box">
                <div className="admin-addons-head">
                  <span className="admin-sizes-heading">
                    {isEn
                      ? "Product Options (Customizable · Multi-Group)"
                      : "Pilihan Varian / Opsi (Nama & Grup Bisa Diatur)"}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost admin-addon-add-btn"
                    onClick={addOptionGroup}
                  >
                    + {isEn ? "Add Option Group" : "Tambah Grup Opsi"}
                  </button>
                </div>

                {form.optionGroups.length === 0 ? (
                  <p className="admin-addons-empty">
                    {isEn
                      ? "No option groups yet. Click + Add Option Group to create Color, Lampshade, Cord, or any custom variant."
                      : "Belum ada grup opsi. Klik + Tambah Grup Opsi untuk membuat pilihan seperti Color, Lampshade, Rangka, dll."}
                  </p>
                ) : (
                  <div className="admin-addons-list">
                    {form.optionGroups.map((group, gIdx) => (
                      <div key={group.id} className="admin-color-card" style={{ gap: "0.75rem" }}>
                        <div className="admin-color-row admin-color-row-text">
                          <label className="field">
                            <span>
                              {isEn ? `Option Title #${gIdx + 1}` : `Judul Opsi #${gIdx + 1}`}
                            </span>
                            <input
                              value={group.title}
                              onChange={(e) =>
                                updateOptionGroupTitle(group.id, e.target.value)
                              }
                              placeholder={
                                isEn
                                  ? "e.g. Color, Lampshade, Cord"
                                  : "Contoh: Color, Lampshade, Finishing"
                              }
                            />
                          </label>
                          <button
                            type="button"
                            className="admin-addon-remove"
                            onClick={() => removeOptionGroup(group.id)}
                            aria-label={isEn ? "Remove option group" : "Hapus grup opsi"}
                            title={isEn ? "Remove option group" : "Hapus grup opsi"}
                          >
                            &times;
                          </button>
                        </div>

                        <div className="admin-addons-list">
                          {group.choices.map((choice, cIdx) => (
                            <div key={choice.id} className="admin-color-card">
                              <div className="admin-color-row admin-color-row-text">
                                <label className="field">
                                  <span>
                                    {isEn
                                      ? `Choice #${cIdx + 1}`
                                      : `Pilihan #${cIdx + 1}`}
                                  </span>
                                  <input
                                    value={choice.name}
                                    onChange={(e) =>
                                      updateOptionChoice(group.id, choice.id, {
                                        name: e.target.value,
                                      })
                                    }
                                    placeholder={
                                      isEn
                                        ? "e.g. Natural / Black / Dome"
                                        : "Contoh: Natural / Black / Dome"
                                    }
                                  />
                                </label>
                                <button
                                  type="button"
                                  className="admin-addon-remove"
                                  onClick={() => removeOptionChoice(group.id, choice.id)}
                                  aria-label={isEn ? "Remove choice" : "Hapus pilihan"}
                                  title={isEn ? "Remove choice" : "Hapus pilihan"}
                                >
                                  &times;
                                </button>
                              </div>

                              <div className="admin-color-media-row">
                                {choice.image ? (
                                  <div className="admin-color-thumb-wrap">
                                    <img
                                      src={choice.image}
                                      alt={choice.name || "Option"}
                                    />
                                    <button
                                      type="button"
                                      className="admin-color-clear"
                                      onClick={() =>
                                        updateOptionChoice(group.id, choice.id, {
                                          image: "",
                                        })
                                      }
                                      title={
                                        isEn
                                          ? "Use default main photo"
                                          : "Gunakan foto utama default"
                                      }
                                    >
                                      &times;
                                    </button>
                                  </div>
                                ) : (
                                  <span className="admin-color-default-tag">
                                    {isEn ? "Default: Main Photo" : "Default: Foto Utama"}
                                  </span>
                                )}
                                <label className="btn btn-ghost admin-color-upload-btn">
                                  <span>
                                    {choice.image
                                      ? isEn
                                        ? "Change Photo"
                                        : "Ganti Foto"
                                      : isEn
                                        ? "+ Photo"
                                        : "+ Foto"}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(e) =>
                                      handleOptionChoiceImageUpload(
                                        group.id,
                                        choice.id,
                                        e
                                      )
                                    }
                                    hidden
                                  />
                                </label>
                                {form.gallery.length > 0 && (
                                  <select
                                    value={choice.image || ""}
                                    onChange={(e) =>
                                      updateOptionChoice(group.id, choice.id, {
                                        image: e.target.value,
                                      })
                                    }
                                    aria-label={
                                      isEn ? "Pick from gallery" : "Pilih dari galeri"
                                    }
                                    className="admin-color-gallery-select"
                                  >
                                    <option value="">
                                      {isEn
                                        ? "— Pick from gallery —"
                                        : "— Pilih dari galeri —"}
                                    </option>
                                    {form.gallery.map((g, gi) => (
                                      <option
                                        key={`${g.slice(0, 20)}-${gi}`}
                                        value={g}
                                      >
                                        {isEn
                                          ? `Gallery Photo #${gi + 1}`
                                          : `Foto Galeri #${gi + 1}`}
                                      </option>
                                    ))}
                                  </select>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          className="btn btn-ghost admin-addon-add-btn"
                          style={{ justifySelf: "start" }}
                          onClick={() => addOptionChoice(group.id)}
                        >
                          + {isEn ? "Add Choice" : "Tambah Pilihan"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="field">
                <span>
                  {isEn
                    ? "Thumbnail & Gallery (Max 1 MB · Auto WebP)"
                    : "Thumbnail & Galeri (Maks 1 MB · Otomatis WebP)"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="admin-file-input"
                />
                {uploadError && (
                  <p className="admin-upload-error" role="alert">
                    {uploadError}
                  </p>
                )}
                {uploadStatus && (
                  <p className="admin-upload-ok" role="status">
                    {uploadStatus}
                  </p>
                )}

                {form.gallery.length > 0 && (
                  <div className="admin-thumb-grid">
                    {form.gallery.map((src, idx) => {
                      const isMain = src === form.image;
                      return (
                        <div
                          key={`${src.slice(0, 40)}-${idx}`}
                          className={`admin-thumb-item${isMain ? " is-main" : ""}`}
                        >
                          <img src={src} alt={`Foto ${idx + 1}`} />
                          <button
                            type="button"
                            className="admin-thumb-remove"
                            onClick={() => removeGalleryImage(src)}
                            aria-label={isEn ? "Remove photo" : "Hapus foto"}
                          >
                            &times;
                          </button>
                          {isMain ? (
                            <span className="admin-thumb-badge">Thumbnail</span>
                          ) : (
                            <button
                              type="button"
                              className="admin-thumb-set"
                              onClick={() => setAsThumbnail(src)}
                            >
                              {isEn ? "Set Main" : "Jadikan Utama"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="admin-url-add">
                  <input
                    value={newImgUrl}
                    onChange={(e) => setNewImgUrl(e.target.value)}
                    placeholder={
                      isEn
                        ? "Or paste image URL / path…"
                        : "Atau tempel URL / path foto…"
                    }
                    aria-label="Add image URL"
                  />
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      addGalleryImage(newImgUrl);
                      setNewImgUrl("");
                    }}
                  >
                    {isEn ? "Add" : "Tambah"}
                  </button>
                </div>
              </div>

              <label className="field">
                <span>{isEn ? "Description" : "Deskripsi"}</span>
                <textarea
                  rows={3}
                  value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                  placeholder={
                    isEn
                      ? "Describe craftsmanship, finish, and suitable spaces..."
                      : "Jelaskan detail pengerjaan, finishing, dan penempatan ruang..."
                  }
                />
              </label>
            </div>

            {/* Right column: Live Product Preview */}
            <aside className="admin-product-preview" aria-label="Live Product Preview">
              <div className="admin-preview-head">
                <span className="admin-preview-label">
                  {isEn ? "Live Preview" : "Pratinjau Tampilan"}
                </span>
                <div className="admin-preview-tabs">
                  <button
                    type="button"
                    className={`admin-preview-tab${previewMode === "detail" ? " is-active" : ""}`}
                    onClick={() => setPreviewMode("detail")}
                  >
                    {isEn ? "Detail Page" : "Detail Produk"}
                  </button>
                  <button
                    type="button"
                    className={`admin-preview-tab${previewMode === "card" ? " is-active" : ""}`}
                    onClick={() => setPreviewMode("card")}
                  >
                    {isEn ? "Catalog Card" : "Kartu Katalog"}
                  </button>
                </div>
              </div>

              {(() => {
                const subObj =
                  activeCategoryObj.subcategories.find(
                    (s) => s.key === form.subcategory
                  ) || activeCategoryObj.subcategories[0];
                const previewGroups = form.optionGroups
                  .map((g) => ({
                    ...g,
                    title: g.title.trim() || (isEn ? "Option" : "Opsi"),
                    choices: g.choices.filter((c) => c.name.trim()),
                  }))
                  .filter((g) => g.choices.length > 0);
                const previewImg =
                  (previewMode === "detail" && previewOptionPhoto) ||
                  form.image.trim() ||
                  form.gallery[0] ||
                  "/images/decor.jpg";
                const previewSizes =
                  form.sizeMode === "single"
                    ? [
                        {
                          key: "standard" as const,
                          label: form.singleSizeLabel.trim() || "One Size",
                          price: Math.max(0, Number(form.priceSingle) || 0),
                          dimensi: form.dimensiSingle.trim() || "Custom",
                        },
                      ]
                    : [
                        {
                          key: "small" as const,
                          label: "Small",
                          price: Math.max(0, Number(form.priceSmall) || 0),
                          dimensi: form.dimensiSmall.trim() || "Custom Small",
                        },
                        {
                          key: "medium" as const,
                          label: "Medium",
                          price: Math.max(0, Number(form.priceMedium) || 0),
                          dimensi: form.dimensiMedium.trim() || "Custom Medium",
                        },
                        {
                          key: "large" as const,
                          label: "Large",
                          price: Math.max(0, Number(form.priceLarge) || 0),
                          dimensi: form.dimensiLarge.trim() || "Custom Large",
                        },
                      ];
                const activePreviewSize =
                  previewSizes.find((s) => s.key === previewSizeKey) ||
                  previewSizes[Math.min(1, previewSizes.length - 1)];
                const validAddons = form.addons.filter((a) => a.label.trim().length > 0);
                const selectedAddonTotal = validAddons
                  .filter((a) => previewAddonIds.includes(a.id))
                  .reduce((sum, a) => sum + (Number(a.priceValue) || 0), 0);
                const previewTotal = activePreviewSize.price + selectedAddonTotal;

                if (previewMode === "card") {
                  return (
                    <div className="admin-preview-card-wrap">
                      <div className="admin-preview-catalog-card">
                        <div className="admin-preview-card-media">
                          <img src={previewImg} alt={form.title || "Preview"} />
                        </div>
                        <div className="admin-preview-card-body">
                          <span className="admin-preview-eyebrow">
                            {activeCategoryObj.label} · {subObj?.label || ""}
                          </span>
                          <h4>
                            {form.title.trim() ||
                              (isEn ? "Product Name" : "Nama Produk")}
                          </h4>
                          <p className="admin-preview-mat">
                            {form.shortMaterial.trim() || "Kayu & Rotan"}
                          </p>
                          <div className="admin-preview-card-foot">
                            <strong>{formatRupiah(activePreviewSize.price)}</strong>
                            <span>{activePreviewSize.dimensi}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="admin-preview-detail">
                    <div className="admin-preview-media">
                      <img src={previewImg} alt={form.title || "Preview"} />
                    </div>
                    {form.gallery.length > 1 && (
                      <div className="admin-preview-thumbs">
                        {form.gallery.slice(0, 5).map((src, i) => (
                          <button
                            key={`${src.slice(0, 24)}-${i}`}
                            type="button"
                            className={`admin-preview-thumb${src === previewImg ? " is-active" : ""}`}
                            onClick={() => {
                              setPreviewOptionPhoto(null);
                              setAsThumbnail(src);
                            }}
                          >
                            <img src={src} alt={`Thumb ${i + 1}`} />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="admin-preview-info">
                      <span className="admin-preview-eyebrow">
                        {activeCategoryObj.label} · {subObj?.label || ""}
                      </span>
                      <h3>
                        {form.title.trim() ||
                          (isEn ? "Product Name" : "Nama Produk")}
                      </h3>
                      <p className="admin-preview-price">
                        {formatRupiah(previewTotal)}
                      </p>

                      <div className="admin-preview-size-group">
                        <span className="admin-preview-size-label">
                          {isEn ? "Select Size" : "Pilih Ukuran"}
                        </span>
                        <div className="admin-preview-size-pills">
                          {previewSizes.map((sz) => (
                            <button
                              key={sz.key}
                              type="button"
                              className={`admin-preview-size-pill${sz.key === previewSizeKey ? " is-active" : ""}`}
                              onClick={() => setPreviewSizeKey(sz.key)}
                            >
                              {sz.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {previewGroups.map((group) => {
                        const activeIdx = previewGroupChoices[group.id] ?? -1;
                        return (
                          <div key={group.id} className="admin-preview-size-group">
                            <span className="admin-preview-size-label">
                              {group.title}
                            </span>
                            <div className="admin-preview-colors">
                              <button
                                type="button"
                                className={`admin-preview-color-chip${activeIdx === -1 ? " is-active" : ""}`}
                                onClick={() => {
                                  setPreviewGroupChoices((prev) => ({
                                    ...prev,
                                    [group.id]: -1,
                                  }));
                                  setPreviewOptionPhoto(null);
                                }}
                              >
                                <span>Default</span>
                              </button>
                              {group.choices.map((choice, idx) => (
                                <button
                                  key={choice.id}
                                  type="button"
                                  className={`admin-preview-color-chip${idx === activeIdx ? " is-active" : ""}`}
                                  onClick={() => {
                                    setPreviewGroupChoices((prev) => ({
                                      ...prev,
                                      [group.id]: idx,
                                    }));
                                    setPreviewOptionPhoto(choice.image || null);
                                  }}
                                >
                                  <span>{choice.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}

                      {validAddons.length > 0 && (
                        <div className="admin-preview-size-group">
                          <span className="admin-preview-size-label">
                            {isEn ? "Add-Ons" : "Add-On"}
                          </span>
                          <div className="admin-preview-addons">
                            {validAddons.map((addon) => {
                              const active = previewAddonIds.includes(addon.id);
                              return (
                                <button
                                  key={addon.id}
                                  type="button"
                                  className={`admin-preview-addon-chip${active ? " is-active" : ""}`}
                                  onClick={() => togglePreviewAddon(addon.id)}
                                >
                                  <span>{addon.label}</span>
                                  <strong>+{formatRupiah(Number(addon.priceValue) || 0)}</strong>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <dl className="admin-preview-specs">
                        <div>
                          <dt>{isEn ? "Dimensions" : "Dimensi"}</dt>
                          <dd>{activePreviewSize.dimensi}</dd>
                        </div>
                        <div>
                          <dt>{isEn ? "Material" : "Material"}</dt>
                          <dd>{form.shortMaterial.trim() || "—"}</dd>
                        </div>
                        {form.finishing.trim() && (
                          <div>
                            <dt>Finishing</dt>
                            <dd>{form.finishing.trim()}</dd>
                          </div>
                        )}
                        <div>
                          <dt>{isEn ? "Lead Time" : "Estimasi"}</dt>
                          <dd>{form.leadTime.trim() || "Pre-Order: 2–4 Minggu"}</dd>
                        </div>
                      </dl>

                      <p className="admin-preview-desc">
                        {form.desc.trim() ||
                          (isEn
                            ? "Custom piece crafted at Sawah Interior workshop, Kerobokan, Bali."
                            : "Produk custom buatan workshop Sawah Interior, Kerobokan, Bali.")}
                      </p>
                      {form.note.trim() && (
                        <p className="admin-preview-note">{form.note.trim()}</p>
                      )}
                    </div>
                  </div>
                );
              })()}
            </aside>
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => dialogRef.current?.close()}
            >
              {isEn ? "Cancel" : "Batal"}
            </button>
            <button type="submit" className="btn btn-primary">
              {isEn ? "Save Product" : "Simpan Produk"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Native <dialog> Add/Edit Category Modal */}
      <dialog
        ref={catDialogRef}
        className="product-dialog admin-dialog"
        aria-labelledby="cat-dialog-title"
      >
        <form className="admin-form" onSubmit={handleSaveCategory}>
          <div className="admin-panel-head">
            <h2 id="cat-dialog-title">
              {editingCatKey
                ? isEn
                  ? "Edit Category"
                  : "Ubah Kategori"
                : isEn
                  ? "Add New Category"
                  : "Tambah Kategori Baru"}
            </h2>
            <button
              type="button"
              className="dialog-close"
              aria-label="Close"
              onClick={() => catDialogRef.current?.close()}
            >
              &times;
            </button>
          </div>

          <div className="admin-form-grid">
            <label className="field">
              <span>{isEn ? "Category Name" : "Nama Kategori"}</span>
              <input
                required
                value={catForm.label}
                onChange={(e) =>
                  setCatForm({ ...catForm, label: e.target.value })
                }
                placeholder="Mis: Dekorasi"
              />
            </label>

            <label className="field">
              <span>{isEn ? "Number (Roman)" : "Nomor (Romawi)"}</span>
              <input
                value={catForm.roman}
                onChange={(e) =>
                  setCatForm({ ...catForm, roman: e.target.value })
                }
                placeholder="V"
              />
            </label>
          </div>

          <label className="field">
            <span>{isEn ? "Subtitle" : "Subjudul Singkat"}</span>
            <input
              value={catForm.subtitle}
              onChange={(e) =>
                setCatForm({ ...catForm, subtitle: e.target.value })
              }
              placeholder="Cermin, vas keramik & dekorasi dinding"
            />
          </label>

          <label className="field">
            <span>
              {isEn
                ? "Sub-Categories (comma separated)"
                : "Sub-Kategori (pisahkan dengan koma)"}
            </span>
            <input
              value={catForm.subcategoriesText}
              onChange={(e) =>
                setCatForm({ ...catForm, subcategoriesText: e.target.value })
              }
              placeholder="Rotan, Kayu, Keramik"
            />
          </label>

          <label className="field">
            <span>{isEn ? "Description" : "Deskripsi"}</span>
            <textarea
              rows={2}
              value={catForm.description}
              onChange={(e) =>
                setCatForm({ ...catForm, description: e.target.value })
              }
            />
          </label>

          <div className="field">
            <span>
              {isEn
                ? "Category Photo (Max 1 MB · Auto WebP)"
                : "Foto Kategori (Maks 1 MB · Otomatis WebP)"}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleCategoryImageUpload}
              disabled={catUploading}
              className="admin-file-input"
            />
            {catUploadError && (
              <p className="admin-upload-error" role="alert">
                {catUploadError}
              </p>
            )}
            {catUploadStatus && (
              <p className="admin-upload-ok" role="status">
                {catUploadStatus}
              </p>
            )}
            {catForm.image && (
              <div className="admin-crop-box">
                <div className="admin-crop-preview">
                  <img
                    src={catForm.image}
                    alt="Category preview"
                    style={{ objectPosition: `${catForm.posX}% ${catForm.posY}%` }}
                  />
                </div>
                <div className="admin-crop-controls">
                  <label className="admin-range-field">
                    <span>
                      {isEn ? "Horizontal Position" : "Geser Kiri / Kanan"} ({catForm.posX}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={catForm.posX}
                      onChange={(e) =>
                        setCatForm({ ...catForm, posX: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label className="admin-range-field">
                    <span>
                      {isEn ? "Vertical Position" : "Geser Atas / Bawah"} ({catForm.posY}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={catForm.posY}
                      onChange={(e) =>
                        setCatForm({ ...catForm, posY: Number(e.target.value) })
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => openCropper(catForm.image, "category")}
                  >
                    {isEn ? "Edit / Crop Image" : "Atur / Potong Foto"}
                  </button>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setCatForm({ ...catForm, posX: 50, posY: 50 })}
                  >
                    {isEn ? "Reset center" : "Reset tengah"}
                  </button>
                  <input
                    value={catForm.image}
                    onChange={(e) =>
                      setCatForm({ ...catForm, image: e.target.value })
                    }
                    placeholder="/images/decor.jpg"
                    aria-label="Category image URL"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => catDialogRef.current?.close()}
            >
              {isEn ? "Cancel" : "Batal"}
            </button>
            <button type="submit" className="btn btn-primary">
              {isEn ? "Save Category" : "Simpan Kategori"}
            </button>
          </div>
        </form>
      </dialog>
      {/* Native <dialog> Edit Landing Page Collection Card */}
      <dialog
        ref={tileDialogRef}
        className="product-dialog admin-dialog"
        aria-labelledby="tile-dialog-title"
        onCancel={(e) => e.preventDefault()}
      >
        {editingTile && (
          <form className="admin-form" onSubmit={handleSaveTile}>
            <div className="admin-panel-head">
              <h2 id="tile-dialog-title">
                {isEn ? "Edit Collection Card" : "Ubah Kartu Koleksi"}
              </h2>
              <button
                type="button"
                className="dialog-close"
                aria-label="Close"
                onClick={() => tileDialogRef.current?.close()}
              >
                &times;
              </button>
            </div>

            <div className="admin-form-grid">
              <label className="field">
                <span>{isEn ? "Title" : "Judul Kartu"}</span>
                <input
                  required
                  value={editingTile.title}
                  onChange={(e) =>
                    setEditingTile({ ...editingTile, title: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>{isEn ? "Target Link" : "Link Tujuan"}</span>
                <input
                  required
                  value={editingTile.href}
                  onChange={(e) =>
                    setEditingTile({ ...editingTile, href: e.target.value })
                  }
                />
              </label>
            </div>

            <label className="field">
              <span>
                {isEn
                  ? `Sub-Categories for "${editingTileCatKey}" (comma separated)`
                  : `Sub-Kategori untuk "${editingTileCatKey}" (pisahkan dengan koma)`}
              </span>
              <input
                value={editingTileSubText}
                onChange={(e) => setEditingTileSubText(e.target.value)}
                placeholder="Lampu Lantai, Lampu Meja, Lampu Gantung, Lampu Dinding"
              />
            </label>

            <div className="field">
              <span>
                {isEn
                  ? "Photo (Max 1 MB · Auto WebP + Square Crop)"
                  : "Foto Kartu (Maks 1 MB · Otomatis WebP + Crop Kotak)"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleTileUpload}
                className="admin-file-input"
              />
              <div className="admin-upload-preview">
                <img src={editingTile.image} alt={editingTile.title} />
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => openCropper(editingTile.image, "tile")}
                >
                  {isEn ? "Crop / Adjust Photo" : "Potong / Atur Foto"}
                </button>
              </div>
            </div>

            <div className="admin-form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => tileDialogRef.current?.close()}
              >
                {isEn ? "Cancel" : "Batal"}
              </button>
              <button type="submit" className="btn btn-primary">
                {isEn ? "Save" : "Simpan"}
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* Native <dialog> Add/Edit Our Project Modal */}
      <dialog
        ref={projectDialogRef}
        className="product-dialog admin-dialog"
        aria-labelledby="project-dialog-title"
        onCancel={(e) => e.preventDefault()}
      >
        <form className="admin-form" onSubmit={handleSaveProject}>
          <div className="admin-panel-head">
            <h2 id="project-dialog-title">
              {editingProjectId
                ? isEn
                  ? "Edit Project"
                  : "Ubah Project"
                : isEn
                  ? "Add New Project"
                  : "Tambah Project Baru"}
            </h2>
            <button
              type="button"
              className="dialog-close"
              aria-label="Close"
              onClick={() => projectDialogRef.current?.close()}
            >
              &times;
            </button>
          </div>

          <div className="admin-form-grid">
            <label className="field">
              <span>{isEn ? "Roman / No." : "Nomor Urut (Romawi)"}</span>
              <input
                required
                value={projectForm.roman}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, roman: e.target.value })
                }
                placeholder="V"
              />
            </label>

            <label className="field">
              <span>{isEn ? "Year" : "Tahun"}</span>
              <input
                required
                value={projectForm.year}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, year: e.target.value })
                }
                placeholder="2026"
              />
            </label>

            <label className="field">
              <span>{isEn ? "Project Title" : "Nama Project"}</span>
              <input
                required
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
                placeholder="Villa Uma — Canggu"
              />
            </label>

            <label className="field">
              <span>{isEn ? "Project Type" : "Tipe / Kategori Project"}</span>
              <input
                required
                value={projectForm.type}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, type: e.target.value })
                }
                placeholder="Private Villa · Commercial"
              />
            </label>
          </div>

          <label className="field">
            <span>{isEn ? "Scope / Details" : "Deskripsi / Lingkup Pekerjaan"}</span>
            <textarea
              rows={3}
              required
              value={projectForm.scope}
              onChange={(e) =>
                setProjectForm({ ...projectForm, scope: e.target.value })
              }
              placeholder="Custom lounge chairs, rattan pendant lamps & teak coffee tables"
            />
          </label>

          <div className="field">
            <span>
              {isEn
                ? "Project Photo (Max 1 MB · Auto WebP)"
                : "Foto Project (Maks 1 MB · Otomatis WebP)"}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleProjectImageUpload}
              disabled={projectUploading}
              className="admin-file-input"
            />
            {projectUploadError && (
              <p className="admin-upload-error" role="alert">
                {projectUploadError}
              </p>
            )}
            {projectUploadStatus && (
              <p className="admin-upload-ok" role="status">
                {projectUploadStatus}
              </p>
            )}
            {projectForm.image && (
              <div className="admin-upload-preview">
                <img src={projectForm.image} alt={projectForm.title || "Project"} />
                <input
                  value={projectForm.image}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, image: e.target.value })
                  }
                  placeholder="/images/hero.jpg"
                  aria-label="Project image URL"
                />
              </div>
            )}
          </div>

          <div className="admin-form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => projectDialogRef.current?.close()}
            >
              {isEn ? "Cancel" : "Batal"}
            </button>
            <button type="submit" className="btn btn-primary">
              {isEn ? "Save Project" : "Simpan Project"}
            </button>
          </div>
        </form>
      </dialog>

      <ImageCropModal
        src={cropState.src}
        open={cropState.open}
        aspect={cropState.aspect ?? 1}
        isEn={isEn}
        onCancel={() => setCropState((prev) => ({ ...prev, open: false }))}
        onApply={handleCropApply}
      />
    </div>
  );
}
