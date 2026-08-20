"use client";

/**
 * Publie un ScrollTrigger dans `triggers` pour que la boucle de rendu puisse
 * lire sa progression à chaque frame.
 *
 * On ne passe volontairement pas par `onUpdate` : ce callback ne se déclenche
 * que tant que le déclencheur est actif, donc un saut direct vers une ancre
 * laisserait les progressions figées à leur valeur d'initialisation — et la
 * scène resterait dans son état de départ, sans la moindre erreur.
 */
import { useEffect, type RefObject } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { triggers, type StateKey } from "@/lib/scroll-state";

export function useTrigger(
  key: StateKey,
  ref: RefObject<HTMLElement | null>,
  options: { start?: string; end?: string } = {},
) {
  const start = options.start ?? "top bottom";
  const end = options.end ?? "bottom top";

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const trigger = ScrollTrigger.create({ trigger: element, start, end });
    triggers[key] = trigger;
    return () => {
      triggers[key] = null;
      trigger.kill();
    };
  }, [key, ref, start, end]);
}
