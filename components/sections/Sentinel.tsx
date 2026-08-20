"use client";

/**
 * SENTINEL. Un balayage passe sur le territoire pendant la section — et le
 * texte dit franchement que le site actuel nomme ces plateformes sans les
 * décrire.
 */
import Link from "next/link";
import { useRef } from "react";
import GapPanel from "@/components/site/GapPanel";
import { useContent } from "@/components/site/Providers";
import { ANCHORS, SENTINEL_SLUGS, paths } from "@/lib/routes";
import { useTrigger } from "@/lib/use-trigger";

export default function Sentinel() {
  const content = useContent();
  const ref = useRef<HTMLElement>(null);
  useTrigger("sentinel", ref, { start: "top 80%", end: "bottom 40%" });

  const { sentinel } = content.home;

  return (
    <section
      ref={ref}
      id={ANCHORS.sentinel}
      data-testid="sentinel"
      className="relative z-10 scroll-mt-24 py-32 sm:py-40"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="kicker text-accent">{sentinel.kicker}</p>
          <div className="rule-accent mt-4 w-full max-w-xs" />
          <h2 className="display mt-8 text-[clamp(2.6rem,7vw,5.5rem)] tracking-[-0.02em]">
            {sentinel.title}
          </h2>
          <p className="lede mt-7 text-lg leading-relaxed text-mist/80">{sentinel.lede}</p>
          <p className="mt-4 leading-relaxed text-muted">{sentinel.body}</p>
        </div>

        <div className="mt-14 grid gap-px border border-veil/10 bg-veil/10 sm:grid-cols-2">
          {SENTINEL_SLUGS.map((slug) => {
            const platform = content.sentinel.platforms[slug];
            return (
              <Link
                key={slug}
                href={paths.sentinelPlatform(slug)}
                className="group bg-ink/85 p-8 backdrop-blur-md transition-colors hover:bg-ink"
              >
                <h3 className="text-xl font-semibold text-mist transition-colors group-hover:text-accent">
                  {platform.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{platform.lede}</p>
                <span className="mt-6 inline-block border-b border-accent pb-1 text-sm text-accent">
                  {content.ui.readMore}
                </span>
              </Link>
            );
          })}
        </div>

        <GapPanel items={content.sentinel.index.gaps} className="mt-10 max-w-3xl" />
      </div>
    </section>
  );
}
