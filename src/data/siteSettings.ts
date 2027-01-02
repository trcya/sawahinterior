export interface HeroBackgroundSettings {
  image: string;
  position: string;
  useVideo: boolean;
  overlayOpacity: number;
}

export const STORAGE_KEY_HERO_BG = "sawah-admin-hero-bg";

export const DEFAULT_HERO_BG: HeroBackgroundSettings = {
  image: "/images/sawah-scenic.jpg",
  position: "50% 50%",
  useVideo: true,
  overlayOpacity: 0.45,
};
