export type Category =
  | "semua"
  | "kursi"
  | "meja"
  | "lemari"
  | "lampu"
  | "mirror"
  | "wall-decor";
export type CategorySlug = Exclude<Category, "semua">;

export interface SubcategoryOption {
  key: string;
  label: string;
}

export interface ProductSize {
  key: "small" | "medium" | "large" | "standard";
  label: string;
  priceValue: number;
  dimensi: string;
}

export interface ProductAddon {
  id: string;
  label: string;
  priceValue: number;
}

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  image?: string;
}

export interface ProductOptionGroup {
  id: string;
  title: string;
  choices: ProductColor[];
}

export interface Product {
  id: string;
  title: string;
  category: CategorySlug;
  subcategory: string;
  subcategoryLabel: string;
  categoryLabel: string;
  shortMaterial: string;
  material: string;
  materials: string[];
  finishing?: string;
  price: string;
  dimensi: string;
  leadTime: string;
  note?: string;
  desc: string;
  image: string;
  gallery: string[];
  alt: string;
  sizes: ProductSize[];
  addons?: ProductAddon[];
  colors?: ProductColor[];
  optionGroups?: ProductOptionGroup[];
}

export interface CategoryInfo {
  key: CategorySlug;
  roman: string;
  label: string;
  subtitle: string;
  description: string;
  image: string;
  imagePosition?: string;
  alt: string;
  subcategories: SubcategoryOption[];
}

export interface CollectionTile {
  id: string;
  group: "lighting" | "object";
  title: string;
  href: string;
  image: string;
  imagePosition?: string;
  subcategories?: SubcategoryOption[];
}

export const DEFAULT_COLLECTION_TILES: CollectionTile[] = [
  {
    id: "pendant-lamp",
    group: "lighting",
    title: "PENDANT LAMP",
    href: "/kategori/lampu?sub=lampu-gantung",
    image: "/images/lamp-pendant.jpg",
    imagePosition: "50% 50%",
    subcategories: [{ key: "lampu-gantung", label: "Lampu Gantung" }],
  },
  {
    id: "table-lamp",
    group: "lighting",
    title: "TABLE LAMP",
    href: "/kategori/lampu?sub=lampu-meja",
    image: "/images/decor.jpg",
    imagePosition: "50% 50%",
    subcategories: [{ key: "lampu-meja", label: "Lampu Meja" }],
  },
  {
    id: "standing-lamp",
    group: "lighting",
    title: "STANDING LAMP",
    href: "/kategori/lampu?sub=lampu-lantai",
    image: "/images/decor.jpg",
    imagePosition: "50% 50%",
    subcategories: [{ key: "lampu-lantai", label: "Lampu Lantai" }],
  },
  {
    id: "wall-lamp",
    group: "lighting",
    title: "WALL LAMP",
    href: "/kategori/lampu?sub=lampu-dinding",
    image: "/images/decor.jpg",
    imagePosition: "50% 50%",
    subcategories: [{ key: "lampu-dinding", label: "Lampu Dinding" }],
  },
  {
    id: "object-table",
    group: "object",
    title: "TABLE",
    href: "/kategori/meja",
    image: "/images/table.jpg",
    imagePosition: "50% 50%",
    subcategories: [
      { key: "meja-makan", label: "Meja Makan" },
      { key: "meja-kopi", label: "Meja Kopi" },
    ],
  },
  {
    id: "object-chair",
    group: "object",
    title: "CHAIR",
    href: "/kategori/kursi",
    image: "/images/chair.jpg",
    imagePosition: "50% 50%",
    subcategories: [
      { key: "kursi-santai", label: "Kursi Santai" },
      { key: "sofa", label: "Sofa Linen" },
    ],
  },
  {
    id: "object-mirror",
    group: "object",
    title: "MIRROR",
    href: "/kategori/mirror",
    image: "/images/cabinet.jpg",
    imagePosition: "50% 50%",
    subcategories: [{ key: "cermin", label: "Cermin" }],
  },
  {
    id: "object-wall-decor",
    group: "object",
    title: "WALL DECOR",
    href: "/kategori/wall-decor",
    image: "/images/hero.jpg",
    imagePosition: "50% 50%",
    subcategories: [{ key: "hiasan-dinding", label: "Hiasan Dinding" }],
  },
];

export function formatRupiah(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "kursi", label: "Kursi" },
  { key: "meja", label: "Meja" },
  { key: "lemari", label: "Lemari" },
  { key: "lampu", label: "Lampu" },
];

export const CATEGORY_CARDS: CategoryInfo[] = [
  {
    key: "kursi",
    roman: "I",
    label: "Kursi",
    subtitle: "Kursi santai & sofa linen",
    description:
      "Koleksi kursi santai kayu, anyaman rotan, dan sofa berlapis kain linen krem yang dibuat untuk kenyamanan bersantai sepanjang hari.",
    image: "/images/chair.jpg",
    alt: "Kategori Kursi vintage kayu dan rotan",
    subcategories: [
      { key: "semua", label: "Semua Kursi" },
      { key: "kursi-santai", label: "Kursi Santai" },
      { key: "sofa", label: "Sofa Linen" },
    ],
  },
  {
    key: "meja",
    roman: "II",
    label: "Meja",
    subtitle: "Meja makan & meja kopi jati",
    description:
      "Meja makan keluarga dan meja kopi bundar dari kayu pilihan dengan sentuhan finishing krem matte yang hangat.",
    image: "/images/table.jpg",
    alt: "Kategori Meja vintage kayu daur ulang",
    subcategories: [
      { key: "semua", label: "Semua Meja" },
      { key: "meja-makan", label: "Meja Makan" },
      { key: "meja-kopi", label: "Meja Kopi" },
    ],
  },
  {
    key: "lemari",
    roman: "III",
    label: "Lemari",
    subtitle: "Bufet & credenza anyaman rotan",
    description:
      "Penyimpanan bernuansa lawas dengan pintu anyaman rotan dan kenop kuningan tua yang menjaga sirkulasi udara tetap baik.",
    image: "/images/cabinet.jpg",
    alt: "Kategori Lemari bufet vintage kayu dan rotan",
    subcategories: [
      { key: "semua", label: "Semua Lemari" },
      { key: "bufet", label: "Bufet Credenza" },
    ],
  },
  {
    key: "lampu",
    roman: "IV",
    label: "Lampu",
    subtitle: "Lampu lantai, meja, gantung & dinding",
    description:
      "Lampu hias bernuansa hangat yang dirangkai dari rotan, rotan sintetis, kain, dan benang untuk hunian pribadi maupun ruang komersial.",
    image: "/images/decor.jpg",
    alt: "Kategori Lampu rotan, keramik, gantung, dan dinding vintage",
    subcategories: [
      { key: "semua", label: "Semua Lampu" },
      { key: "lampu-lantai", label: "Lampu Lantai" },
      { key: "lampu-meja", label: "Lampu Meja" },
      { key: "lampu-gantung", label: "Lampu Gantung" },
      { key: "lampu-dinding", label: "Lampu Dinding" },
    ],
  },
  {
    key: "mirror",
    roman: "V",
    label: "Mirror",
    subtitle: "Cermin bingkai kayu & rotan custom",
    description:
      "Cermin dengan bingkai kayu jati dan anyaman rotan yang dapat disesuaikan ukuran dan bentuknya.",
    image: "/images/cabinet.jpg",
    alt: "Kategori Mirror cermin kayu jati dan rotan",
    subcategories: [
      { key: "semua", label: "Semua Mirror" },
      { key: "cermin-dinding", label: "Cermin Dinding" },
      { key: "cermin-berdiri", label: "Cermin Berdiri" },
    ],
  },
  {
    key: "wall-decor",
    roman: "VI",
    label: "Wall Decor",
    subtitle: "Dekorasi dinding anyaman & kayu",
    description:
      "Aksesoris dinding berbahan rotan, benang, dan kayu pilihan untuk memberi tekstur hangat pada ruangan.",
    image: "/images/hero.jpg",
    alt: "Kategori Wall Decor anyaman rotan dan kayu",
    subcategories: [
      { key: "semua", label: "Semua Wall Decor" },
      { key: "anyaman-dinding", label: "Anyaman Dinding" },
      { key: "panel-kayu", label: "Panel Kayu" },
    ],
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "kursi-santai-padi",
    title: "Kursi Santai Padi",
    category: "kursi",
    subcategory: "kursi-santai",
    subcategoryLabel: "Kursi Santai",
    categoryLabel: "Kursi",
    shortMaterial: "Kayu & Rotan",
    material: "Kayu jati solid, anyaman rotan alami, bantalan linen krem",
    materials: ["Kayu Jati Solid", "Anyaman Rotan Alami", "Kain Linen Krem"],
    price: "Rp 2.850.000",
    dimensi: "68 × 74 × 80 cm",
    leadTime: "Pre-Order: 3–5 Minggu",
    note: "*Tersedia opsi custom warna & kain",
    desc: "Kursi santai bersandaran rotan dengan lengkungan klasik era 60-an. Dikerjakan langsung di workshop Kerobokan, Bali dengan konstruksi kokoh untuk ruang baca, teras rumah, maupun area lounge villa.",
    image: "/images/chair.jpg",
    gallery: ["/images/chair.jpg", "/images/hero.jpg"],
    alt: "Kursi Santai Padi berbahan kayu jati dengan sandaran rotan dan bantalan linen krem",
    sizes: [
      { key: "small", label: "Small", priceValue: 2450000, dimensi: "W: 62 cm | D: 68 cm | H: 76 cm" },
      { key: "medium", label: "Medium", priceValue: 2850000, dimensi: "W: 68 cm | D: 74 cm | H: 80 cm" },
      { key: "large", label: "Large", priceValue: 3350000, dimensi: "W: 76 cm | D: 80 cm | H: 84 cm" },
    ],
  },
  {
    id: "sofa-linen-kapas",
    title: "Sofa Linen Kapas",
    category: "kursi",
    subcategory: "sofa",
    subcategoryLabel: "Sofa Linen",
    categoryLabel: "Kursi",
    shortMaterial: "Linen & Kayu",
    material: "Rangka kayu jati, busa lembut, pelapis kain linen putih krem",
    materials: ["Rangka Kayu Jati", "Busa Kepadatan Tinggi", "Kain Linen Putih Krem"],
    price: "Rp 7.200.000",
    dimensi: "165 × 82 × 75 cm",
    leadTime: "Pre-Order: 4–6 Minggu",
    note: "*Sarung bantal dapat dilepas & dicuci",
    desc: "Sofa berproporsi rendah dengan bantalan linen krem lembut yang menghadirkan kesan tenang dan lapang. Ukuran dapat disesuaikan untuk hunian pribadi maupun lobi hotel.",
    image: "/images/sofa.jpg",
    gallery: ["/images/sofa.jpg", "/images/hero.jpg"],
    alt: "Sofa Linen Kapas dua dudukan dengan rangka kayu jati dan bantal linen krem",
    sizes: [
      { key: "small", label: "Small", priceValue: 5900000, dimensi: "W: 140 cm | D: 78 cm | H: 75 cm" },
      { key: "medium", label: "Medium", priceValue: 7200000, dimensi: "W: 165 cm | D: 82 cm | H: 75 cm" },
      { key: "large", label: "Large", priceValue: 8800000, dimensi: "W: 200 cm | D: 86 cm | H: 76 cm" },
    ],
  },
  {
    id: "meja-makan-lembah",
    title: "Meja Makan Lembah",
    category: "meja",
    subcategory: "meja-makan",
    subcategoryLabel: "Meja Makan",
    categoryLabel: "Meja",
    shortMaterial: "Kayu Daur Ulang",
    material: "Kayu jati daur ulang, finishing matte natural cream wash",
    materials: ["Kayu Jati Daur Ulang", "Finishing Matte Cream Wash"],
    price: "Rp 6.400.000",
    dimensi: "180 × 90 × 76 cm",
    leadTime: "Pre-Order: 4–6 Minggu",
    note: "*Harga belum termasuk kursi",
    desc: "Meja makan dengan permukaan kayu bertekstur lembut dan siluet hangat khas furnitur vintage Nusantara. Dikerjakan custom di workshop kami sesuai ukuran ruang makan Anda.",
    image: "/images/table.jpg",
    gallery: ["/images/table.jpg", "/images/hero.jpg"],
    alt: "Meja Makan Lembah dari kayu jati vintage dengan perlengkapan makan keramik krem",
    sizes: [
      { key: "small", label: "Small", priceValue: 5200000, dimensi: "L: 150 cm | W: 85 cm | H: 75 cm" },
      { key: "medium", label: "Medium", priceValue: 6400000, dimensi: "L: 180 cm | W: 90 cm | H: 76 cm" },
      { key: "large", label: "Large", priceValue: 7900000, dimensi: "L: 220 cm | W: 100 cm | H: 76 cm" },
    ],
  },
  {
    id: "meja-kopi-bulir",
    title: "Meja Kopi Bulir",
    category: "meja",
    subcategory: "meja-kopi",
    subcategoryLabel: "Meja Kopi",
    categoryLabel: "Meja",
    shortMaterial: "Kayu Bubut",
    material: "Kayu jati bubut halus, lilin lebah matte",
    materials: ["Kayu Jati Solid", "Finishing Lilin Lebah Matte"],
    price: "Rp 2.450.000",
    dimensi: "Ø 85 × 42 cm",
    leadTime: "Pre-Order: 2–4 Minggu",
    note: "*Dapat dipesan dalam ukuran custom",
    desc: "Meja kopi bundar dengan detail kaki bubut klasik. Ukuran proporsional untuk ruang keluarga, teras villa, maupun sudut santai bernuansa krem dan putih.",
    image: "/images/coffee-table.jpg",
    gallery: ["/images/coffee-table.jpg", "/images/hero.jpg"],
    alt: "Meja Kopi Bulir bundar kayu jati di atas karpet goni krem",
    sizes: [
      { key: "small", label: "Small", priceValue: 1950000, dimensi: "Diameter: 65 cm | Height: 40 cm" },
      { key: "medium", label: "Medium", priceValue: 2450000, dimensi: "Diameter: 85 cm | Height: 42 cm" },
      { key: "large", label: "Large", priceValue: 3100000, dimensi: "Diameter: 105 cm | Height: 44 cm" },
    ],
  },
  {
    id: "bufet-anyam-senja",
    title: "Bufet Anyam Senja",
    category: "lemari",
    subcategory: "bufet",
    subcategoryLabel: "Bufet Credenza",
    categoryLabel: "Lemari",
    shortMaterial: "Kayu & Rotan",
    material: "Kayu jati, pintu geser rotan cane, tarikan kuningan tua",
    materials: ["Kayu Jati Pilihan", "Pintu Anyaman Rotan", "Tarikan Kuningan Tua"],
    price: "Rp 5.900.000",
    dimensi: "150 × 45 × 78 cm",
    leadTime: "Pre-Order: 4–6 Minggu",
    note: "*Sekat rak dalam dapat disesuaikan",
    desc: "Bufet credenza dengan dua pintu geser anyaman rotan yang menjaga sirkulasi udara tetap baik sekaligus memberi siluet hangat dan rapi.",
    image: "/images/cabinet.jpg",
    gallery: ["/images/cabinet.jpg", "/images/hero.jpg"],
    alt: "Bufet Anyam Senja berbahan kayu jati dengan pintu geser anyaman rotan dan kenop kuningan",
    sizes: [
      { key: "small", label: "Small", priceValue: 4800000, dimensi: "L: 120 cm | D: 42 cm | H: 76 cm" },
      { key: "medium", label: "Medium", priceValue: 5900000, dimensi: "L: 150 cm | D: 45 cm | H: 78 cm" },
      { key: "large", label: "Large", priceValue: 7400000, dimensi: "L: 190 cm | D: 48 cm | H: 80 cm" },
    ],
  },
  {
    id: "lampu-ranting-lantai",
    title: "Lampu Lantai Ranting",
    category: "lampu",
    subcategory: "lampu-lantai",
    subcategoryLabel: "Lampu Lantai",
    categoryLabel: "Lampu",
    shortMaterial: "Rotan & Benang",
    material: "Anyaman rotan alami, rangka besi hitam doff, kabel kain",
    materials: ["Anyaman Rotan Alami", "Rangka Besi Finishing Doff", "Kabel Kain Vintage"],
    price: "Rp 1.650.000",
    dimensi: "Ø 34 × T 145 cm",
    leadTime: "Pre-Order: 2–3 Minggu",
    note: "*Harga belum termasuk bohlam LED",
    desc: "Lampu lantai berdiri berbahan anyaman rotan terbuka yang menyebarkan bayangan hangat ke dinding ruang tamu, sudut baca, maupun kamar tidur villa.",
    image: "/images/decor.jpg",
    gallery: ["/images/decor.jpg", "/images/lamp-pendant.jpg"],
    alt: "Lampu Lantai Ranting berbahan anyaman rotan vintage",
    sizes: [
      { key: "small", label: "Small", priceValue: 1350000, dimensi: "Diameter: 28 cm | Height: 120 cm" },
      { key: "medium", label: "Medium", priceValue: 1650000, dimensi: "Diameter: 34 cm | Height: 145 cm" },
      { key: "large", label: "Large", priceValue: 2150000, dimensi: "Diameter: 42 cm | Height: 170 cm" },
    ],
  },
  {
    id: "lampu-meja-kemuning",
    title: "Lampu Meja Kemuning",
    category: "lampu",
    subcategory: "lampu-meja",
    subcategoryLabel: "Lampu Meja",
    categoryLabel: "Lampu",
    shortMaterial: "Keramik & Linen",
    material: "Keramik matte krem bintik alami, kap kain linen tipis",
    materials: ["Keramik Matte Krem", "Kap Kain Linen", "Fitting Kuningan"],
    price: "Rp 920.000",
    dimensi: "Ø 26 × T 38 cm",
    leadTime: "Pre-Order: 2–3 Minggu",
    note: "*Harga belum termasuk bohlam LED",
    desc: "Lampu meja untuk nakas atau meja sudut baca. Cahaya lembutnya menembus kain linen krem untuk menciptakan suasana tenang di malam hari.",
    image: "/images/decor.jpg",
    gallery: ["/images/decor.jpg", "/images/lamp-pendant.jpg"],
    alt: "Lampu Meja Kemuning keramik krem dengan kap linen vintage",
    sizes: [
      { key: "small", label: "Small", priceValue: 750000, dimensi: "Diameter: 20 cm | Height: 30 cm" },
      { key: "medium", label: "Medium", priceValue: 920000, dimensi: "Diameter: 26 cm | Height: 38 cm" },
      { key: "large", label: "Large", priceValue: 1180000, dimensi: "Diameter: 32 cm | Height: 46 cm" },
    ],
  },
  {
    id: "lampu-gantung-sawah",
    title: "Lampu Gantung Sawah",
    category: "lampu",
    subcategory: "lampu-gantung",
    subcategoryLabel: "Lampu Gantung",
    categoryLabel: "Lampu",
    shortMaterial: "Rotan Anyam",
    material: "Kap rotan anyam tangan, fitting kuningan antik, kabel linen",
    materials: ["Rotan Anyam Tangan", "Fitting Kuningan Antik", "Kabel Kain Linen"],
    price: "Rp 1.150.000",
    dimensi: "Ø 45 × T 32 cm",
    leadTime: "Pre-Order: 2–4 Minggu",
    note: "*Tersedia juga material rotan sintetis",
    desc: "Lampu gantung berdesain klasik yang cocok digantung di atas meja makan kayu, teras, maupun ruang tengah kafe dan villa berlangit-langit tinggi.",
    image: "/images/lamp-pendant.jpg",
    gallery: ["/images/lamp-pendant.jpg", "/images/decor.jpg"],
    alt: "Lampu Gantung Sawah dari anyaman rotan di ruang krem hangat",
    sizes: [
      { key: "small", label: "Small", priceValue: 890000, dimensi: "Diameter: 35 cm | Height: 26 cm" },
      { key: "medium", label: "Medium", priceValue: 1150000, dimensi: "Diameter: 45 cm | Height: 32 cm" },
      { key: "large", label: "Large", priceValue: 1580000, dimensi: "Diameter: 60 cm | Height: 42 cm" },
    ],
  },
  {
    id: "lampu-dinding-senja",
    title: "Lampu Dinding Senja",
    category: "lampu",
    subcategory: "lampu-dinding",
    subcategoryLabel: "Lampu Dinding",
    categoryLabel: "Lampu",
    shortMaterial: "Kuningan & Linen",
    material: "Lengan kuningan tua, kap linen lipit (pleated) warna gading",
    materials: ["Lengan Kuningan Tua", "Kap Kain Linen Lipit"],
    price: "Rp 780.000",
    dimensi: "L 18 × T 28 × D 22 cm",
    leadTime: "Pre-Order: 2–3 Minggu",
    note: "*Harga belum termasuk bohlam LED",
    desc: "Lampu dinding bergaya lawas dengan kap kain lipit klasik. Ideal untuk koridor, sisi cermin, maupun dinding samping tempat tidur.",
    image: "/images/decor.jpg",
    gallery: ["/images/decor.jpg", "/images/lamp-pendant.jpg"],
    alt: "Lampu Dinding Senja berbahan kuningan tua dengan kap linen lipit krem",
    sizes: [
      { key: "small", label: "Small", priceValue: 650000, dimensi: "W: 15 cm | D: 18 cm | H: 24 cm" },
      { key: "medium", label: "Medium", priceValue: 780000, dimensi: "W: 18 cm | D: 22 cm | H: 28 cm" },
      { key: "large", label: "Large", priceValue: 960000, dimensi: "W: 22 cm | D: 26 cm | H: 34 cm" },
    ],
  },
  {
    id: "cermin-lengkung-jati",
    title: "Cermin Lengkung Jati",
    category: "mirror",
    subcategory: "cermin-dinding",
    subcategoryLabel: "Cermin Dinding",
    categoryLabel: "Mirror",
    shortMaterial: "Kayu Jati & Kaca",
    material: "Bingkai kayu jati solid finishing natural matte, kaca cermin bevel",
    materials: ["Kayu Jati Solid", "Kaca Cermin 5mm"],
    price: "Rp 1.450.000",
    dimensi: "70 × 100 cm",
    leadTime: "Pre-Order: 2–3 Minggu",
    note: "*Tersedia ukuran custom sesuai dinding",
    desc: "Cermin dinding berbingkai kayu jati dengan lekukan lembut yang menghadirkan kesan luas dan hangat di ruang tamu atau kamar mandi.",
    image: "/images/cabinet.jpg",
    gallery: ["/images/cabinet.jpg", "/images/hero.jpg"],
    alt: "Cermin Lengkung Jati berbingkai kayu solid",
    sizes: [
      { key: "small", label: "Small", priceValue: 1150000, dimensi: "W: 55 cm | H: 80 cm" },
      { key: "medium", label: "Medium", priceValue: 1450000, dimensi: "W: 70 cm | H: 100 cm" },
      { key: "large", label: "Large", priceValue: 1950000, dimensi: "W: 90 cm | H: 160 cm" },
    ],
  },
  {
    id: "dekor-anyam-lingkar",
    title: "Hiasan Dinding Lingkar Sawah",
    category: "wall-decor",
    subcategory: "anyaman-dinding",
    subcategoryLabel: "Anyaman Dinding",
    categoryLabel: "Wall Decor",
    shortMaterial: "Rotan & Benang",
    material: "Anyaman rotan alami kombinasi serat benang kapas",
    materials: ["Rotan Alami", "Benang Kapas", "Pengait Kuningan"],
    price: "Rp 680.000",
    dimensi: "Set 3 pcs (Ø 30 / 45 / 60 cm)",
    leadTime: "Pre-Order: 1–2 Minggu",
    note: "*Dapat dipesan satuan atau set",
    desc: "Set dekorasi dinding anyaman tangan yang memberi tekstur alami dan kehangatan pada dinding putih ruang keluarga maupun kamar tidur.",
    image: "/images/hero.jpg",
    gallery: ["/images/hero.jpg", "/images/decor.jpg"],
    alt: "Hiasan Dinding Lingkar Sawah berbahan rotan dan benang",
    sizes: [
      { key: "small", label: "Small", priceValue: 480000, dimensi: "Diameter: 40 cm" },
      { key: "medium", label: "Medium", priceValue: 680000, dimensi: "Set 3 pcs (30 / 45 / 60 cm)" },
      { key: "large", label: "Large", priceValue: 950000, dimensi: "Set 5 pcs (Custom)" },
    ],
  },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORY_CARDS.find((c) => c.key === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

/** Search across name, category, sub-category, all materials, description & notes */
export function matchesProductQuery(p: Product, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const terms = q.split(/\s+/).filter(Boolean);
  const haystack = [
    p.title,
    p.categoryLabel,
    p.subcategoryLabel,
    p.shortMaterial,
    p.material,
    ...(p.materials || []),
    p.desc,
    p.note || "",
  ]
    .join(" ")
    .toLowerCase();
  return terms.every((term) => haystack.includes(term));
}
