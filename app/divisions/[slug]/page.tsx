import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/site/PageShell";
import { DEFAULT_CONTENT } from "@/lib/content";
import { DIVISION_SLUGS, type DivisionSlug } from "@/lib/routes";

/** Les six divisions sont prérendues : la liste des identifiants fait foi. */
export function generateStaticParams() {
  return DIVISION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/divisions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const division = DEFAULT_CONTENT.divisions[slug as DivisionSlug];
  if (!division) return {};
  // Les métadonnées sont rendues côté serveur : elles suivent la langue
  // prérendue. C'est le prix connu d'une bascule de langue sans changement
  // d'URL — seul le français est indexé.
  return { title: `${division.name} — F&MMCI`, description: division.lede };
}

export default async function Page({ params }: PageProps<"/divisions/[slug]">) {
  const { slug } = await params;
  if (!DIVISION_SLUGS.includes(slug as DivisionSlug)) notFound();
  return <PageShell target={{ family: "division", slug: slug as DivisionSlug }} />;
}
