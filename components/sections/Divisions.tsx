"use client";

/**
 * Les six divisions. La liste est collante, le territoire est poussé à droite,
 * et chaque division allume son propre motif dans la scène — maillage, signal,
 * couches, flux, élévation, ressources.
 *
 * La division active se déduit de la progression, pas d'un `onUpdate` : la
 * boucle de rendu lit la même valeur que le composant.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useContent } from "@/components/site/Providers";
import { ScrollTrigger } from "@/lib/gsap";
import { ANCHORS, DIVISION_SLUGS, paths } from "@/lib/routes";
import { scrollState, triggers } from "@/lib/scroll-state";

export default function Divisions() {
  const content = useContent();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Un déclencheur pour la section entière : c'est lui que la scène lit pour
    // savoir où en est le parcours des divisions.
    const section = ScrollTrigger.create({
      trigger: element,
      start: "top 60%",
      end: "bottom 80%",
    });
    triggers.divisions = section;

    /**
     * Un déclencheur par ligne, plutôt qu'une division de la progression
     * globale : c'est la seule façon d'allumer la division au moment où sa
     * ligne traverse le regard, et pas trois cents pixels plus tôt. Une règle
     * de trois sur la progression donnait une ligne allumée en bas d'écran.
     */
    const rows = Array.from(
      element.querySelectorAll<HTMLElement>("[data-division-row]"),
    );
    const rowTriggers = rows.map((row, index) =>
      ScrollTrigger.create({
        trigger: row,
        start: "top 62%",
        end: "bottom 62%",
        onToggle: (self) => {
          if (!self.isActive) return;
          scrollState.activeDivision = index;
          setActive(index);
        },
      }),
    );

    // Hors de la section, aucune division n'est active : sans ça, les anneaux
    // rouges du motif « Signal » restent allumés jusque dans le hero.
    const guard = ScrollTrigger.create({
      trigger: element,
      start: "top 80%",
      end: "bottom 20%",
      onLeave: () => {
        scrollState.activeDivision = -1;
      },
      onLeaveBack: () => {
        scrollState.activeDivision = -1;
      },
    });
    // Les déclencheurs de ligne rallument la bonne division dès qu'on revient
    // dans la section, quel que soit le sens d'arrivée.
    if (!guard.isActive) scrollState.activeDivision = -1;

    return () => {
      triggers.divisions = null;
      scrollState.activeDivision = -1;
      section.kill();
      guard.kill();
      rowTriggers.forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <section
      ref={ref}
      id={ANCHORS.divisions}
      data-testid="divisions"
      className="relative z-10 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid lg:grid-cols-[minmax(0,32rem)_1fr]">
          <div>
            <div className="pt-24 sm:pt-32">
              <p className="kicker text-accent">{content.home.divisions.kicker}</p>
              <div className="rule-accent mt-4 w-full max-w-sm" />
              <h2 className="display mt-8 text-[clamp(2rem,4.4vw,3.2rem)]">
                {content.home.divisions.title}
              </h2>
              <p className="lede mt-6 max-w-xl text-lg leading-relaxed text-mist/80">
                {content.home.divisions.lede}
              </p>
              <p className="mt-4 font-mono text-xs text-muted">{content.home.divisions.hint}</p>
            </div>

            {/* Six blocs d'une hauteur d'écran : c'est ce qui donne à chaque
                division le temps d'exister avant la suivante. */}
            <ol className="mt-16">
              {DIVISION_SLUGS.map((slug, index) => {
                const division = content.divisions[slug];
                const isActive = active === index;
                return (
                  <li
                    key={slug}
                    data-division-row
                    className="flex h-[62vh] items-center lg:h-[70vh]"
                  >
                    <div
                      className={`division-row w-full border-l-2 py-6 pl-6 pr-4 ${
                        isActive ? "is-active" : "border-veil/12"
                      }`}
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-xs ${isActive ? "text-accent" : "text-muted"}`}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-mono text-[0.65rem] uppercase tracking-[0.2em] ${
                            isActive ? "text-accent" : "text-muted/60"
                          }`}
                        >
                          {content.home.divisions.motifs[slug]}
                        </span>
                      </div>
                      <h3 className="display mt-3 text-[clamp(1.6rem,3vw,2.4rem)]">
                        {division.name}
                      </h3>
                      <p className="mt-3 max-w-md text-base leading-relaxed text-mist/75">
                        {division.line}
                      </p>
                      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                        {division.offers.slice(0, 3).map((offer) => (
                          <li key={offer} className="text-sm text-muted">
                            {offer}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={paths.division(slug)}
                        className="mt-6 inline-flex items-center gap-2 border-b border-accent pb-1 text-sm font-medium text-accent transition-opacity hover:opacity-75"
                      >
                        {content.ui.readMore}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* La colonne de droite est vide : c'est là que vit la scène. */}
          <div aria-hidden="true" className="hidden lg:block" />
        </div>
      </div>
    </section>
  );
}
