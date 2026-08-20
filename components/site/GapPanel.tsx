"use client";

/**
 * Le bloc « à fournir ».
 *
 * Le site actuel a des pages entières qui répondent « This Page Does Not
 * Exist » : ni coordonnées, ni références, ni chiffres. Plutôt que de remplir
 * avec du plausible, chaque page dit ce qui lui manque. Ce n'est pas un aveu de
 * faiblesse : c'est la liste de travail, et elle disparaît d'elle-même quand
 * les informations arrivent.
 */
import { useContent } from "@/components/site/Providers";

export default function GapPanel({ items, className = "" }: { items?: readonly string[]; className?: string }) {
  const content = useContent();
  if (!items || items.length === 0) return null;

  return (
    <aside
      data-testid="gap-panel"
      className={`border border-dashed border-accent/45 bg-accent/[0.05] p-6 sm:p-7 ${className}`}
    >
      <p className="kicker text-accent">{content.gaps.title}</p>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{content.gaps.lede}</p>
      <ul className="mt-5 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-relaxed text-mist/85">
            <span aria-hidden="true" className="mt-2 block h-px w-4 shrink-0 bg-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 font-mono text-[0.65rem] uppercase tracking-widest text-muted/60">
        {content.gaps.footnote}
      </p>
    </aside>
  );
}
