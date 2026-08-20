import type { Metadata } from "next";
import PageShell from "@/components/site/PageShell";
import { DEFAULT_CONTENT } from "@/lib/content";

export const metadata: Metadata = {
  title: `${DEFAULT_CONTENT.sentinel.index.title} — F&MMCI`,
  description: DEFAULT_CONTENT.sentinel.index.lede,
};

export default function Page() {
  return <PageShell target={{ family: "sentinel-index" }} />;
}
