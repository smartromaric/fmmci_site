import Link from "next/link";
import { BRAND } from "@/lib/config";

/**
 * Le mot-marque, redessiné en type plutôt qu'importé en image : le logo actuel
 * est un JPEG de 327 pixels de large, inutilisable au-delà d'une barre de
 * navigation. Bloc rouge, lettres blanches — c'est exactement l'identité
 * existante, mais nette à toutes les tailles et en thème clair comme sombre.
 */
export default function Wordmark({
  size = "sm",
  href = "/",
}: {
  size?: "sm" | "lg";
  href?: string | null;
}) {
  const mark = (
    <span
      className={
        size === "lg"
          ? "inline-flex items-center bg-accent px-4 py-2 text-white"
          : "inline-flex items-center bg-accent px-2.5 py-1.5 text-white"
      }
    >
      <span
        className={size === "lg" ? "display text-3xl leading-none" : "display text-base leading-none"}
      >
        {BRAND.name}
      </span>
    </span>
  );

  if (!href) return mark;
  return (
    <Link href={href} className="inline-flex focus-visible:outline-2 focus-visible:outline-accent">
      <span className="sr-only">{BRAND.name} — {BRAND.legal}</span>
      <span aria-hidden="true">{mark}</span>
    </Link>
  );
}
