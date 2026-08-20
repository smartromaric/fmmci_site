import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/site/PageShell";
import { DEFAULT_CONTENT } from "@/lib/content";
import { SECTOR_SLUGS, type SectorSlug } from "@/lib/routes";

export function generateStaticParams() {
  return SECTOR_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/secteurs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const sector = DEFAULT_CONTENT.sectors[slug as SectorSlug];
  if (!sector) return {};
  return { title: `${sector.name} — F&MMCI`, description: sector.lede };
}

export default async function Page({ params }: PageProps<"/secteurs/[slug]">) {
  const { slug } = await params;
  if (!SECTOR_SLUGS.includes(slug as SectorSlug)) notFound();
  return <PageShell target={{ family: "sector", slug: slug as SectorSlug }} />;
}
