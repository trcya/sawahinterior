"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_HERO_BG,
  STORAGE_KEY_HERO_BG,
  type HeroBackgroundSettings,
} from "@/data/siteSettings";
import { supabase } from "@/lib/supabase";

export function HeroBackdrop() {
  const [heroBg, setHeroBg] = useState<HeroBackgroundSettings>(DEFAULT_HERO_BG);

  useEffect(() => {
    let active = true;

    async function load() {
      if (supabase) {
        const { data, error } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", "hero_bg")
          .maybeSingle();

        if (!active) return;
        if (!error && data?.value) {
          setHeroBg({ ...DEFAULT_HERO_BG, ...(data.value as Partial<HeroBackgroundSettings>) });
          return;
        }
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY_HERO_BG);
        if (saved && active) {
          const parsed = JSON.parse(saved) as Partial<HeroBackgroundSettings>;
          setHeroBg({ ...DEFAULT_HERO_BG, ...parsed });
        }
      } catch {
        // Ignore storage errors
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div
        className="hero-scenic-fallback"
        style={{
          backgroundImage: `url('${heroBg.image || DEFAULT_HERO_BG.image}')`,
          backgroundPosition: heroBg.position || "50% 50%",
        }}
        aria-hidden="true"
      />

      {heroBg.useVideo && (
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={heroBg.image || DEFAULT_HERO_BG.image}
          aria-hidden="true"
        >
          <source src="/videos/scenic.mp4" type="video/mp4" />
        </video>
      )}

      <div
        className="hero-scenic-veil"
        style={{
          background: `linear-gradient(180deg, rgba(16, 12, 10, ${Math.min(0.85, heroBg.overlayOpacity + 0.08)}) 0%, rgba(16, 12, 10, ${heroBg.overlayOpacity}) 55%, rgba(16, 12, 10, ${Math.min(0.9, heroBg.overlayOpacity + 0.14)}) 100%)`,
        }}
        aria-hidden="true"
      />
    </>
  );
}
