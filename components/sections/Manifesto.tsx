"use client";

/**
 * Le groupe. Pendant cette section, le maillage se tisse entre les sommets du
 * territoire — d'où le nom de l'état partagé : `network`.
 */
import { useRef } from "react";
import { useContent } from "@/components/site/Providers";
import { ANCHORS } from "@/lib/routes";
import { useTrigger } from "@/lib/use-trigger";

export default function Manifesto() {
  const content = useContent();
  const ref = useRef<HTMLElement>(null);
  useTrigger("network", ref, { start: "top 85%", end: "bottom 55%" });

  const { manifesto } = content.home;

  return (
    <section
      ref={ref}
      id={ANCHORS.groupe}
      data-testid="manifesto"
      className="relative z-10 scroll-mt-24 py-32 sm:py-40"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="kicker text-accent">{manifesto.kicker}</p>
          <div className="rule-accent mt-4 w-full max-w-md" />
          <h2 className="display mt-8 text-[clamp(2.1rem,5.2vw,4rem)]">{manifesto.title}</h2>
          <div className="mt-8 space-y-5">
            {manifesto.body.map((paragraph) => (
              <p key={paragraph} className="lede max-w-2xl text-lg leading-relaxed text-mist/80">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <dl className="mt-20 grid gap-px border border-veil/10 bg-veil/10 sm:grid-cols-3">
          {manifesto.marks.map((mark) => (
            <div key={mark.label} className="bg-ink/85 p-7 backdrop-blur-md">
              <dt className="sr-only">{mark.label}</dt>
              <dd>
                <span className="display block text-[clamp(3rem,7vw,5rem)] text-accent">
                  {mark.value}
                </span>
                <span className="mt-3 block text-sm font-medium text-mist">{mark.label}</span>
                {mark.note ? (
                  <span className="mt-2 block text-sm leading-relaxed text-muted">{mark.note}</span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
