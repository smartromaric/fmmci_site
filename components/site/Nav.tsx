"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useContent, useLocale, useTheme } from "@/components/site/Providers";
import Wordmark from "@/components/site/Wordmark";
import {
  DIVISION_SLUGS,
  GROUP_SLUGS,
  SECTOR_SLUGS,
  SUPERMAP_SLUGS,
  paths,
} from "@/lib/routes";

type PanelKey = "groupe" | "divisions" | "secteurs" | "supermap" | null;

export default function Nav() {
  const content = useContent();
  const { locale, setLocale } = useLocale();
  const { theme, toggle } = useTheme();
  const [docked, setDocked] = useState(false);
  const [panel, setPanel] = useState<PanelKey>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setDocked(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items: { key: Exclude<PanelKey, null>; label: string; links: { href: string; label: string; note?: string }[] }[] = [
    {
      key: "groupe",
      label: content.nav.groupe,
      links: GROUP_SLUGS.map((slug) => ({
        href: paths.group(slug),
        label: content.group[slug].title,
      })),
    },
    {
      key: "divisions",
      label: content.nav.divisions,
      links: DIVISION_SLUGS.map((slug) => ({
        href: paths.division(slug),
        label: content.divisions[slug].name,
        note: content.divisions[slug].line,
      })),
    },
    {
      key: "supermap",
      label: content.nav.supermap,
      links: SUPERMAP_SLUGS.map((slug) => ({
        href: paths.supermap(slug),
        label: content.supermap[slug].name,
        note: content.supermap[slug].line,
      })),
    },
    {
      key: "secteurs",
      label: content.nav.secteurs,
      links: SECTOR_SLUGS.map((slug) => ({
        href: paths.sector(slug),
        label: content.sectors[slug].name,
      })),
    },
  ];

  return (
    <header
      className={`nav-bar fixed inset-x-0 top-0 z-50 ${docked ? "is-docked" : ""}`}
      onMouseLeave={() => setPanel(null)}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 sm:px-8">
        <Wordmark />

        <nav aria-label={content.ui.menu} className="ml-2 hidden items-center gap-1 lg:flex">
          {items.map((item) => (
            <div key={item.key} className="relative">
              <button
                type="button"
                aria-expanded={panel === item.key}
                aria-haspopup="true"
                onMouseEnter={() => setPanel(item.key)}
                onFocus={() => setPanel(item.key)}
                onClick={() => setPanel(panel === item.key ? null : item.key)}
                className={`px-3 py-2 text-sm transition-colors ${
                  panel === item.key ? "text-accent" : "text-mist/80 hover:text-mist"
                }`}
              >
                {item.label}
              </button>
            </div>
          ))}
          <Link
            href={paths.sentinel}
            className="px-3 py-2 text-sm text-mist/80 transition-colors hover:text-mist"
          >
            {content.nav.sentinel}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
            className="kicker border border-veil/15 px-2.5 py-1.5 text-mist/70 transition-colors hover:border-veil/35 hover:text-mist"
            aria-label={content.ui.locale}
          >
            {locale === "fr" ? "FR" : "EN"}
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={content.ui.theme}
            className="border border-veil/15 p-2 text-mist/70 transition-colors hover:border-veil/35 hover:text-mist"
          >
            <span aria-hidden="true" className="block h-3.5 w-3.5">
              {theme === "dark" ? (
                <svg viewBox="0 0 16 16" fill="none" className="h-full w-full">
                  <circle cx="8" cy="8" r="3.2" fill="currentColor" />
                  <path
                    d="M8 .8v2.1M8 13.1v2.1M.8 8h2.1M13.1 8h2.1M2.9 2.9l1.5 1.5M11.6 11.6l1.5 1.5M13.1 2.9l-1.5 1.5M4.4 11.6l-1.5 1.5"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" fill="none" className="h-full w-full">
                  <path
                    d="M13.4 9.9A5.8 5.8 0 0 1 6.1 2.6a5.9 5.9 0 1 0 7.3 7.3Z"
                    fill="currentColor"
                  />
                </svg>
              )}
            </span>
          </button>
          <Link
            href={paths.contact}
            className="hidden bg-accent px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 sm:inline-block"
          >
            {content.nav.contact}
          </Link>
          <button
            type="button"
            className="border border-veil/15 px-3 py-2 text-sm text-mist lg:hidden"
            onClick={() => dialogRef.current?.showModal()}
          >
            {content.ui.menu}
          </button>
        </div>
      </div>

      {/* Panneau de bureau. Il descend de la barre, il ne la recouvre pas. */}
      {panel ? (
        <div className="mega-panel absolute inset-x-0 top-16 hidden border-y border-veil/10 bg-ink/95 backdrop-blur-xl lg:block">
          <div className="mx-auto grid max-w-[1400px] gap-x-10 gap-y-3 px-8 py-8 sm:grid-cols-2 lg:grid-cols-3">
            {items
              .find((item) => item.key === panel)!
              .links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setPanel(null)}
                  className="group border-b border-veil/8 py-3 transition-colors hover:border-accent"
                >
                  <span className="block text-[0.95rem] text-mist transition-colors group-hover:text-accent">
                    {link.label}
                  </span>
                  {link.note ? (
                    <span className="mt-1 block text-sm text-muted">{link.note}</span>
                  ) : null}
                </Link>
              ))}
          </div>
        </div>
      ) : null}

      {/* Menu mobile : un <dialog> natif, donc focus piégé, Échap et fond inerte
          fournis par le navigateur plutôt que réécrits à la main. */}
      <dialog
        ref={dialogRef}
        className="centered w-[min(92vw,30rem)] border border-veil/12 bg-ink p-0 text-mist"
      >
        <div className="flex items-center justify-between border-b border-veil/10 px-5 py-4">
          <Wordmark />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="kicker text-muted"
          >
            {content.ui.close}
          </button>
        </div>
        <nav className="max-h-[70vh] overflow-y-auto px-5 py-4" aria-label={content.ui.menu}>
          {items.map((item) => (
            <div key={item.key} className="mb-5">
              <p className="kicker mb-2 text-accent">{item.label}</p>
              <ul>
                {item.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => dialogRef.current?.close()}
                      className="block border-b border-veil/8 py-2.5 text-mist"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link
            href={paths.sentinel}
            onClick={() => dialogRef.current?.close()}
            className="block border-b border-veil/8 py-2.5 text-mist"
          >
            {content.nav.sentinel}
          </Link>
          <Link
            href={paths.contact}
            onClick={() => dialogRef.current?.close()}
            className="mt-5 block bg-accent px-4 py-3 text-center font-semibold text-white"
          >
            {content.nav.contact}
          </Link>
        </nav>
      </dialog>
    </header>
  );
}
