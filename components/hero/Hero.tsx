"use client";

/**
 * Le hero épinglé. Un seul ScrollTrigger : la chronologie des voiles de texte y
 * est accrochée, et la scène lit sa progression. Le scroll ne joue pas une
 * vidéo — il calcule un état.
 */
import { useEffect, useRef } from "react";
import { useContent } from "@/components/site/Providers";
import { HERO_PHASES } from "@/lib/config";
import { gsap } from "@/lib/gsap";
import { triggers } from "@/lib/scroll-state";

export default function Hero() {
  const content = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLParagraphElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const context = gsap.context(() => {
      // L'épinglage est fait par `position: sticky`, pas par GSAP : pas de
      // conteneur d'espacement inséré dans le flux, donc pas de saut de mise en
      // page au rafraîchissement. ScrollTrigger ne sert ici qu'à mesurer.
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 0.4,
        },
        defaults: { ease: "none" },
      });

      // La boucle de rendu lira ce déclencheur à chaque frame.
      triggers.hero = timeline.scrollTrigger ?? null;

      timeline
        .to(kickerRef.current, { opacity: 0, duration: 0.1 }, HERO_PHASES.hold[1])
        .to(hintRef.current, { opacity: 0, duration: 0.08 }, 0.1)
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.14 },
          HERO_PHASES.land[1] - 0.08,
        )
        .fromTo(
          readoutRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.1 },
          HERO_PHASES.borders[0],
        );
    }, section);

    return () => {
      triggers.hero = null;
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-testid="hero"
      className="relative h-[420vh]"
      aria-label={content.home.hero.kicker}
    >
      <div ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-between px-5 pb-10 pt-24 sm:px-8 sm:pb-14">
          <p ref={kickerRef} className="kicker max-w-md text-muted">
            {content.home.hero.kicker}
          </p>

          {/* Le mot-marque n'est pas ici : il est dessiné par le nuage de
              points, au centre du canvas. Le titre de la page est la baseline,
              qui arrive quand le territoire s'est posé. */}
          <div ref={titleRef} className="max-w-3xl opacity-0">
            <div className="rule-accent mb-6 w-24" />
            <h1 className="display text-[clamp(1.9rem,4.6vw,3.6rem)]">
              <span className="sr-only">F&amp;MMCI — </span>
              {content.home.hero.baseline}
            </h1>
            <p className="mt-5 text-sm text-muted">{content.home.hero.legal}</p>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div ref={hintRef} className="flex items-center gap-3">
              <span className="scroll-hint block h-8 w-px bg-accent" aria-hidden="true" />
              <span className="kicker text-mist/70">{content.ui.scroll}</span>
            </div>

            <div
              ref={readoutRef}
              className="hidden text-right font-mono text-[0.7rem] leading-relaxed text-muted opacity-0 sm:block"
            >
              <p>05°20′N 004°02′W · ABIDJAN</p>
              <p className="text-muted/60">{content.ui.sceneCaption} — 14</p>
              <p className="only-reduced mt-2 max-w-xs text-muted/60">
                {content.ui.reducedMotion}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
