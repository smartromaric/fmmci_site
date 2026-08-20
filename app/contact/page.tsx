import type { Metadata } from "next";
import ContactPage from "@/components/site/ContactPage";
import { DEFAULT_CONTENT } from "@/lib/content";

export const metadata: Metadata = {
  title: `${DEFAULT_CONTENT.contact.title} — F&MMCI`,
  description: DEFAULT_CONTENT.contact.lede,
};

export default function Page() {
  return <ContactPage />;
}
