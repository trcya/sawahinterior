export interface ProjectItem {
  id: string;
  roman: string;
  title: string;
  type: string;
  scope: string;
  year: string;
  image: string;
  alt: string;
}

export const STORAGE_KEY_PROJECTS = "sawah-admin-projects";

export const DEFAULT_PROJECTS: ProjectItem[] = [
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
