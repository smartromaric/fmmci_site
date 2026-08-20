"use client";

/**
 * Les évènements. Un seul est documenté sur le site actuel : Berlin, février
 * 2023. Il est repris tel quel — la section ne se remplit pas de déplacements
 * inventés pour faire nombre.
 */
import GapPanel from "@/components/site/GapPanel";
import { useContent } from "@/components/site/Providers";
import { ANCHORS } from "@/lib/routes";

export default function Events() {
  const content = useContent();
  const { events } = content.home;

  return (
    <section
      id={ANCHORS.evenements}
      data-testid="events"
      className="relative z-10 scroll-mt-24 py-32 sm:py-40"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,26rem)_1fr]">
          <div>
            <p className="kicker text-accent">{events.kicker}</p>
            <div className="rule-accent mt-4 w-full max-w-xs" />
            <h2 className="display mt-8 text-[clamp(1.9rem,3.6vw,2.8rem)]">{events.title}</h2>
            <p className="lede mt-6 leading-relaxed text-muted">{events.lede}</p>
          </div>

          <div>
            <ol className="panel divide-y divide-veil/10">
              {events.items.map((item) => (
                <li key={item.date} className="grid gap-3 p-7 sm:grid-cols-[10rem_1fr] sm:gap-8">
                  <div>
                    <p className="font-mono text-xs text-accent">{item.date}</p>
                    <p className="mt-1 font-mono text-xs text-muted">{item.place}</p>
                  </div>
                  <p className="leading-relaxed text-mist/85">{item.body}</p>
                </li>
              ))}
            </ol>
            <GapPanel items={events.gaps} className="mt-8" />
          </div>
        </div>
      </div>
    </section>
  );
}
