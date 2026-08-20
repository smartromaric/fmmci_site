"use client";

/**
 * Lenis se branche **dans** le ticker GSAP, jamais en parallèle : sans ça, le
 * scrub des ScrollTrigger et le rendu de la scène tombent sur deux frames
 * différentes, et l'animation vibre d'un pixel en permanence.
 */
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { expose } from "@/lib/debug";
import { lenisRef } from "@/lib/scroll-state";

export default function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Mouvement réduit : pas de lissage. Le scroll reste natif, la scène
      // garde ses états — elle ne fait que ne plus frémir.
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({ lerp: 0.085 });
    lenisRef.current = lenis;
    expose("lenis", lenis);

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return null;
}
