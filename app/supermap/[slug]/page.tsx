import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/site/PageShell";
import { DEFAULT_CONTENT } from "@/lib/content";
import { SUPERMAP_SLUGS, type SupermapSlug } from "@/lib/routes";

export function generateStaticParams() {
  return SUPERMAP_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/supermap/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = DEFAULT_CONTENT.supermap[slug as SupermapSlug];
  if (!product) return {};
  return { title: `${product.name} — SuperMap CI — F&MMCI`, description: product.lede };
}

export default async function Page({ params }: PageProps<"/supermap/[slug]">) {
  const { slug } = await params;
  if (!SUPERMAP_SLUGS.includes(slug as SupermapSlug)) notFound();
  return <PageShell target={{ family: "supermap", slug: slug as SupermapSlug }} />;
}
