"use client";

/**
 * SuperMap CI. C'est ici que le territoire se sépare en quatre plans obliques :
 * la démonstration littérale de ce qu'est un système d'information géographique
 * — des couches interrogeables, pas des images empilées.
 */
import Link from "next/link";
import { useRef } from "react";
import { useContent } from "@/components/site/Providers";
import { ANCHORS, SUPERMAP_SLUGS, paths } from "@/lib/routes";
import { useTrigger } from "@/lib/use-trigger";

export default function Supermap() {
  const content = useContent();
  const ref = useRef<HTMLElement>(null);
  useTrigger("layers", ref, { start: "top 75%", end: "bottom 60%" });

  const { supermap } = content.home;

  return (
    <section
      ref={ref}
      id={ANCHORS.supermap}
      data-testid="supermap"
      className="relative z-10 scroll-mt-24 py-32 sm:py-48"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <p className="kicker text-accent">{supermap.kicker}</p>
            <div className="rule-accent mt-4 w-full max-w-sm" />
            <h2 className="display mt-8 text-[clamp(2rem,4.4vw,3.2rem)]">{supermap.title}</h2>
            <p className="lede mt-8 max-w-xl text-lg leading-relaxed text-mist/80">
              {supermap.lede}
            </p>
            <p className="mt-5 max-w-xl leading-relaxed text-muted">{supermap.body}</p>
            <Link
              href={paths.division("supermap-ci")}
              className="mt-8 inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              {supermap.cta}
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <ol className="panel divide-y divide-veil/10 self-start">
            {SUPERMAP_SLUGS.map((slug, index) => {
              const product = content.supermap[slug];
              return (
                <li key={slug}>
                  <Link
                    href={paths.supermap(slug)}
                    className="group flex items-baseline gap-5 px-6 py-5 transition-colors hover:bg-veil/[0.04]"
                  >
                    <span className="font-mono text-xs text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-mist transition-colors group-hover:text-accent">
                        {product.name}
                      </span>
                      <span className="mt-1 block text-sm text-muted">{product.line}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
