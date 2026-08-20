import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/site/PageShell";
import { DEFAULT_CONTENT } from "@/lib/content";
import { SENTINEL_SLUGS, type SentinelSlug } from "@/lib/routes";

export function generateStaticParams() {
  return SENTINEL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/sentinel/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const platform = DEFAULT_CONTENT.sentinel.platforms[slug as SentinelSlug];
  if (!platform) return {};
  return { title: `${platform.title} — SENTINEL — F&MMCI`, description: platform.lede };
}

export default async function Page({ params }: PageProps<"/sentinel/[slug]">) {
  const { slug } = await params;
  if (!SENTINEL_SLUGS.includes(slug as SentinelSlug)) notFound();
  return <PageShell target={{ family: "sentinel", slug: slug as SentinelSlug }} />;
}
