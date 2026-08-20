"use client";

/**
 * Les treize secteurs. La scène s'efface derrière : la grille typographique
 * prend toute la place, puis la carte revient pour le retrait final.
 */
import Link from "next/link";
import { useRef } from "react";
import { useContent } from "@/components/site/Providers";
import { ANCHORS, SECTOR_SLUGS, paths } from "@/lib/routes";
import { useTrigger } from "@/lib/use-trigger";

export default function Sectors() {
  const content = useContent();
  const ref = useRef<HTMLElement>(null);
  useTrigger("sectors", ref, { start: "top 90%", end: "top 30%" });

  return (
    <section
      ref={ref}
      id={ANCHORS.secteurs}
      data-testid="sectors"
      className="relative z-10 scroll-mt-24 border-y border-veil/10 bg-ink/90 py-32 backdrop-blur-xl sm:py-40"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="kicker text-accent">{content.home.sectors.kicker}</p>
          <div className="rule-accent mt-4 w-full max-w-sm" />
          <h2 className="display mt-8 text-[clamp(2rem,4.4vw,3.2rem)]">
            {content.home.sectors.title}
          </h2>
          <p className="lede mt-7 text-lg leading-relaxed text-mist/80">
            {content.home.sectors.lede}
          </p>
        </div>

        {/* Les filets sont portés par les cases, pas par un fond visible entre
            elles : treize secteurs sur trois colonnes laissent deux cases vides,
            et un fond de gouttière s'y voyait comme deux tuiles manquantes. */}
        <ul className="mt-16 grid border-l border-t border-veil/10 sm:grid-cols-2 lg:grid-cols-3">
          {SECTOR_SLUGS.map((slug, index) => {
            const sector = content.sectors[slug];
            return (
              <li key={slug} className="border-b border-r border-veil/10">
                <Link
                  href={paths.sector(slug)}
                  className="group flex h-full flex-col p-7 transition-colors hover:bg-veil/[0.04]"
                >
                  <span className="font-mono text-xs text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-4 text-lg font-semibold text-mist transition-colors group-hover:text-accent">
                    {sector.name}
                  </span>
                  <span className="mt-2 text-sm leading-relaxed text-muted">{sector.lede}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
