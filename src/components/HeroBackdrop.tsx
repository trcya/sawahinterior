"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  DEFAULT_HERO_BG,
  STORAGE_KEY_HERO_BG,
  normalizeHeroBg,
  type HeroBackgroundSettings,
} from "@/data/siteSettings";
import { supabase } from "@/lib/supabase";

interface HeroBackdropProps {
  initialHeroBg?: HeroBackgroundSettings;
}

export function HeroBackdrop({ initialHeroBg }: HeroBackdropProps) {
  const [heroBg, setHeroBg] = useState<HeroBackgroundSettings>(
    initialHeroBg ?? DEFAULT_HERO_BG
  );
  const [activeIndex, setActiveIndex] = useState(0);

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
          setHeroBg(normalizeHeroBg(data.value as Partial<HeroBackgroundSettings>));
          return;
        }
      }

      if (initialHeroBg) return;

      try {
        const saved = localStorage.getItem(STORAGE_KEY_HERO_BG);
        if (saved && active) {
          const parsed = JSON.parse(saved) as Partial<HeroBackgroundSettings>;
          setHeroBg(normalizeHeroBg(parsed));
        }
      } catch {
        // Ignore storage errors
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [initialHeroBg]);

  const slides = heroBg.images.length > 0 ? heroBg.images : [DEFAULT_HERO_BG.image];
  const safeIndex = activeIndex % slides.length;

  useEffect(() => {
    if (slides.length <= 1 || heroBg.useVideo) return;
    const ms = Math.max(2, heroBg.intervalSec || 5) * 1000;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [slides.length, heroBg.intervalSec, heroBg.useVideo]);

  return (
    <>
      {slides.map((src, idx) => {
        const isActive = idx === safeIndex;
        const canOptimize = src.startsWith("/") || src.startsWith("https://");
        const slidePos = heroBg.positions?.[idx] || heroBg.position || "50% 50%";
        return (
          <div
            key={`${src.slice(0, 32)}-${idx}`}
            className={`hero-scenic-fallback hero-slide${isActive ? " is-active" : ""}`}
            data-transition={slides.length > 1 ? heroBg.transition : "none"}
            aria-hidden="true"
          >
            {canOptimize ? (
              <Image
                src={src}
                alt=""
                fill
                sizes="100vw"
                quality={75}
                priority={idx === 0}
                className="hero-scenic-img"
                style={{ objectPosition: slidePos }}
              />
            ) : (
              <img
                src={src}
                alt=""
                className="hero-scenic-img"
                style={{ objectPosition: slidePos }}
                fetchPriority={idx === 0 ? "high" : "low"}
                loading={idx === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            )}
          </div>
        );
      })}

      {heroBg.useVideo && (
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={slides[0] || DEFAULT_HERO_BG.image}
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
