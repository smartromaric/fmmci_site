"use client";

/**
 * Le retrait. La caméra recule, le territoire redevient un point, et deux arcs
 * partent vers l'Afrique et l'Asie — les deux aires que le groupe cite.
 */
import Link from "next/link";
import { useRef } from "react";
import { useContent } from "@/components/site/Providers";
import { ANCHORS, paths } from "@/lib/routes";
import { useTrigger } from "@/lib/use-trigger";

export default function Reach() {
  const content = useContent();
  const ref = useRef<HTMLElement>(null);
  useTrigger("reach", ref, { start: "top 85%", end: "bottom bottom" });

  const { reach } = content.home;

  return (
    <section
      ref={ref}
      id={ANCHORS.contact}
      data-testid="reach"
      className="relative z-10 flex min-h-[110vh] scroll-mt-24 items-end py-32 sm:py-40"
    >
      <div className="mx-auto w-full max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="kicker text-accent">{reach.kicker}</p>
          <div className="rule-accent mt-4 w-full max-w-xs" />
          <h2 className="display mt-8 text-[clamp(2rem,4.4vw,3.4rem)]">{reach.title}</h2>
          <p className="lede mt-7 text-lg leading-relaxed text-mist/80">{reach.body}</p>
          <Link
            href={paths.contact}
            className="mt-10 inline-flex items-center gap-3 bg-accent px-6 py-4 font-semibold text-white transition-opacity hover:opacity-90"
          >
            {reach.cta}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
