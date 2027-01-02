export type HeroTransitionType = "fade" | "slide" | "zoom-fade" | "none";

export interface HeroBackgroundSettings {
  image: string;
  images: string[];
  position: string;
  positions?: string[];
  useVideo: boolean;
  overlayOpacity: number;
  transition: HeroTransitionType;
  intervalSec: number;
}

export const STORAGE_KEY_HERO_BG = "sawah-admin-hero-bg";

export const DEFAULT_HERO_BG: HeroBackgroundSettings = {
  image: "/images/sawah-scenic.jpg",
  images: ["/images/sawah-scenic.jpg"],
  position: "50% 50%",
  useVideo: true,
  overlayOpacity: 0.45,
  transition: "fade",
  intervalSec: 5,
};

export function normalizeHeroBg(
  raw?: Partial<HeroBackgroundSettings> | null
): HeroBackgroundSettings {
  const base = { ...DEFAULT_HERO_BG, ...(raw || {}) };
  const rawList = Array.isArray(raw?.images) ? raw.images.filter(Boolean) : [];
  const images =
    rawList.length > 0
      ? rawList
      : [base.image || DEFAULT_HERO_BG.image];
  const fallbackPos = base.position || "50% 50%";
  const positions = images.map(
    (_, idx) => (Array.isArray(raw?.positions) && raw.positions[idx]) || fallbackPos
  );
  return {
    ...base,
    image: images[0],
    images,
    positions,
    transition: base.transition || "fade",
    intervalSec: Math.max(2, Number(base.intervalSec) || 5),
  };
}
