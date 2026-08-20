"use client";

/**
 * Le gabarit des pages intérieures.
 *
 * Il reçoit une famille et un identifiant, jamais un objet de contenu : c'est
 * lui qui va chercher le texte dans la langue courante. Sans ça, la bascule
 * FR/EN ne changerait rien sur les trente pages du site.
 *
 * La scène est présente, en mode calme : une seule image dessinée, pas de
 * boucle. Le territoire reste là, il ne bouge plus.
 */
import Link from "next/link";
import GapPanel from "@/components/site/GapPanel";
import { useContent } from "@/components/site/Providers";
import TerritoryStage from "@/components/TerritoryStage";
import type { Article } from "@/lib/content/types";
import {
  DIVISION_SLUGS,
  GROUP_SLUGS,
  SECTOR_SLUGS,
  SUPERMAP_SLUGS,
  paths,
  type DivisionSlug,
  type GroupSlug,
  type SectorSlug,
  type SentinelSlug,
  type SupermapSlug,
} from "@/lib/routes";

export type ShellTarget =
  | { family: "division"; slug: DivisionSlug }
  | { family: "sector"; slug: SectorSlug }
  | { family: "supermap"; slug: SupermapSlug }
  | { family: "group"; slug: GroupSlug }
  | { family: "sentinel-index" }
  | { family: "sentinel"; slug: SentinelSlug };

type Crumb = { href: string; label: string };
type Related = { href: string; label: string; note?: string };

export default function PageShell({ target }: { target: ShellTarget }) {
  const content = useContent();

  let article: Article;
  let offers: readonly string[] | undefined;
  let crumbs: Crumb[] = [];
  let related: Related[] = [];
  let relatedTitle = content.ui.related;

  if (target.family === "division") {
    const division = content.divisions[target.slug];
    article = division;
    offers = division.offers;
    crumbs = [{ href: paths.home, label: content.ui.home }, { href: "#", label: content.nav.divisions }];
    relatedTitle = content.ui.allDivisions;
    related = DIVISION_SLUGS.filter((slug) => slug !== target.slug).map((slug) => ({
      href: paths.division(slug),
      label: content.divisions[slug].name,
      note: content.divisions[slug].line,
    }));
  } else if (target.family === "sector") {
    const sector = content.sectors[target.slug];
    article = {
      kicker: content.nav.secteurs,
      title: sector.name,
      lede: sector.lede,
      blocks: sector.blocks,
      gaps: sector.gaps,
    };
    crumbs = [{ href: paths.home, label: content.ui.home }, { href: "#", label: content.nav.secteurs }];
    relatedTitle = content.ui.allSectors;
    related = SECTOR_SLUGS.filter((slug) => slug !== target.slug).map((slug) => ({
      href: paths.sector(slug),
      label: content.sectors[slug].name,
    }));
  } else if (target.family === "supermap") {
    const product = content.supermap[target.slug];
    article = product;
    crumbs = [
      { href: paths.home, label: content.ui.home },
      { href: paths.division("supermap-ci"), label: content.nav.supermap },
    ];
    related = SUPERMAP_SLUGS.filter((slug) => slug !== target.slug).map((slug) => ({
      href: paths.supermap(slug),
      label: content.supermap[slug].name,
      note: content.supermap[slug].line,
    }));
  } else if (target.family === "group") {
    article = content.group[target.slug];
    crumbs = [{ href: paths.home, label: content.ui.home }, { href: "#", label: content.nav.groupe }];
    related = GROUP_SLUGS.filter((slug) => slug !== target.slug).map((slug) => ({
      href: paths.group(slug),
      label: content.group[slug].title,
    }));
  } else if (target.family === "sentinel-index") {
    article = content.sentinel.index;
    crumbs = [
      { href: paths.home, label: content.ui.home },
      { href: paths.division("technologie"), label: content.divisions.technologie.name },
    ];
    related = (["plateforme-de-securite", "plateforme-de-surveillance"] as SentinelSlug[]).map(
      (slug) => ({
        href: paths.sentinelPlatform(slug),
        label: content.sentinel.platforms[slug].title,
        note: content.sentinel.platforms[slug].lede,
      }),
    );
  } else {
    article = content.sentinel.platforms[target.slug];
    crumbs = [
      { href: paths.home, label: content.ui.home },
      { href: paths.sentinel, label: content.nav.sentinel },
    ];
  }

  return (
    <>
      <TerritoryStage mode="quiet" />
      <main id="content" className="relative z-10">
        <article className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
          <nav aria-label={content.ui.back} className="mb-10">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] uppercase tracking-widest text-muted">
              {crumbs.map((crumb, index) => (
                <li key={crumb.label} className="flex items-center gap-2">
                  {index > 0 ? <span aria-hidden="true">/</span> : null}
                  {crumb.href === "#" ? (
                    <span>{crumb.label}</span>
                  ) : (
                    <Link href={crumb.href} className="hover:text-mist">
                      {crumb.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <header className="max-w-3xl">
            <p className="kicker text-accent">{article.kicker}</p>
            <div className="rule-accent mt-4 w-full max-w-sm" />
            <h1 className="display mt-8 text-[clamp(2.2rem,5.4vw,4.2rem)]">{article.title}</h1>
            <p className="lede mt-8 text-lg leading-relaxed text-mist/80">{article.lede}</p>
          </header>

          <div className="mt-20 grid gap-16 lg:grid-cols-[minmax(0,42rem)_minmax(0,22rem)] lg:gap-20">
            <div className="space-y-12">
              {article.blocks.map((block) => (
                <section key={block.heading}>
                  <h2 className="text-xl font-semibold text-mist">{block.heading}</h2>
                  <p className="mt-4 leading-relaxed text-mist/75">{block.body}</p>
                  {block.bullets ? (
                    <ul className="mt-6 space-y-3">
                      {block.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3 leading-relaxed text-mist/75">
                          <span
                            aria-hidden="true"
                            className="mt-3 block h-px w-4 shrink-0 bg-accent"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

              <GapPanel items={article.gaps} />
            </div>

            <aside className="space-y-10">
              {offers ? (
                <div className="panel p-7">
                  <p className="kicker text-accent">{content.ui.offers}</p>
                  <ul className="mt-5 space-y-3">
                    {offers.map((offer) => (
                      <li
                        key={offer}
                        className="border-b border-veil/10 pb-3 text-sm leading-relaxed text-mist/85 last:border-0 last:pb-0"
                      >
                        {offer}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {article.facts && article.facts.length > 0 ? (
                <dl className="panel divide-y divide-veil/10">
                  {article.facts.map((fact) => (
                    <div key={fact.label} className="p-6">
                      <dt className="text-sm text-muted">{fact.label}</dt>
                      <dd className="display mt-2 text-3xl text-accent">{fact.value}</dd>
                      {fact.note ? (
                        <p className="mt-2 text-sm leading-relaxed text-muted">{fact.note}</p>
                      ) : null}
                    </div>
                  ))}
                </dl>
              ) : null}

              {related.length > 0 ? (
                <nav aria-label={relatedTitle}>
                  <p className="kicker mb-4 text-muted">{relatedTitle}</p>
                  <ul className="border-t border-veil/10">
                    {related.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group block border-b border-veil/10 py-3.5 transition-colors hover:border-accent"
                        >
                          <span className="block text-sm text-mist transition-colors group-hover:text-accent">
                            {item.label}
                          </span>
                          {item.note ? (
                            <span className="mt-1 block text-sm text-muted">{item.note}</span>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}

              <Link
                href={paths.contact}
                className="inline-flex w-full items-center justify-between bg-accent px-5 py-4 font-semibold text-white transition-opacity hover:opacity-90"
              >
                {content.nav.contact}
                <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </div>
        </article>
      </main>
    </>
  );
}
