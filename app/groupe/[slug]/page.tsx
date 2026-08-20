import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/site/PageShell";
import { DEFAULT_CONTENT } from "@/lib/content";
import { GROUP_SLUGS, type GroupSlug } from "@/lib/routes";

export function generateStaticParams() {
  return GROUP_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/groupe/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = DEFAULT_CONTENT.group[slug as GroupSlug];
  if (!article) return {};
  return { title: `${article.title} — F&MMCI`, description: article.lede };
}

export default async function Page({ params }: PageProps<"/groupe/[slug]">) {
  const { slug } = await params;
  if (!GROUP_SLUGS.includes(slug as GroupSlug)) notFound();
  return <PageShell target={{ family: "group", slug: slug as GroupSlug }} />;
}
