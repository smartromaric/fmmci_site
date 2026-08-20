"use client";

import Link from "next/link";
import { useContent } from "@/components/site/Providers";
import Wordmark from "@/components/site/Wordmark";
import { BRAND } from "@/lib/config";
import { DIVISION_SLUGS, GROUP_SLUGS, SECTOR_SLUGS, paths } from "@/lib/routes";

const SOCIAL: { key: keyof typeof BRAND.social; label: string }[] = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
];

export default function Footer() {
  const content = useContent();
  const year = 2026;

  return (
    <footer className="relative z-10 border-t border-veil/10 bg-ink/92 backdrop-blur-xl">
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <Wordmark size="lg" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              {content.footer.tagline}
            </p>
            <p className="mt-3 text-xs text-muted/70">{BRAND.legal}</p>
          </div>

          <nav aria-label={content.footer.company}>
            <p className="kicker mb-4 text-accent">{content.footer.company}</p>
            <ul className="space-y-2.5 text-sm">
              {GROUP_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link href={paths.group(slug)} className="text-mist/75 hover:text-mist">
                    {content.group[slug].title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={paths.sentinel} className="text-mist/75 hover:text-mist">
                  {content.nav.sentinel}
                </Link>
              </li>
              <li>
                <Link href={paths.contact} className="text-mist/75 hover:text-mist">
                  {content.nav.contact}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={content.footer.divisions}>
            <p className="kicker mb-4 text-accent">{content.footer.divisions}</p>
            <ul className="space-y-2.5 text-sm">
              {DIVISION_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link href={paths.division(slug)} className="text-mist/75 hover:text-mist">
                    {content.divisions[slug].name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={content.footer.sectors}>
            <p className="kicker mb-4 text-accent">{content.footer.sectors}</p>
            <ul className="space-y-2.5 text-sm">
              {SECTOR_SLUGS.map((slug) => (
                <li key={slug}>
                  <Link href={paths.sector(slug)} className="text-mist/75 hover:text-mist">
                    {content.sectors[slug].name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 border-t border-veil/10 pt-8">
          <p className="kicker mb-4 text-muted">{content.footer.follow}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {SOCIAL.map((item) => (
              <li key={item.key}>
                <a
                  href={BRAND.social[item.key]}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-mist/75 hover:text-accent"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 space-y-2 border-t border-veil/10 pt-6 text-xs leading-relaxed text-muted/80">
          <p>
            © {year} {BRAND.name}. {content.footer.rights}{" "}
            <span className="text-muted/60">{content.footer.legalPending}</span>
          </p>
          {/* Le fond cartographique est libre, mais sous condition d'attribution. */}
          <p>{content.footer.attribution}</p>
          <p>{content.footer.sourceNote}</p>
        </div>
      </div>
    </footer>
  );
}
