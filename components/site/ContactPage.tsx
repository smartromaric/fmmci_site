"use client";

import ContactForm from "@/components/site/ContactForm";
import GapPanel from "@/components/site/GapPanel";
import { useContent } from "@/components/site/Providers";
import TerritoryStage from "@/components/TerritoryStage";
import { BRAND } from "@/lib/config";

const SOCIAL: { key: keyof typeof BRAND.social; label: string }[] = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
];

export default function ContactPage() {
  const content = useContent();
  const { contact } = content;

  return (
    <>
      <TerritoryStage mode="quiet" />
      <main id="content" className="relative z-10">
        <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
          <header className="max-w-3xl">
            <p className="kicker text-accent">{contact.kicker}</p>
            <div className="rule-accent mt-4 w-full max-w-sm" />
            <h1 className="display mt-8 text-[clamp(2.2rem,5.4vw,4.2rem)]">{contact.title}</h1>
            <p className="lede mt-8 text-lg leading-relaxed text-mist/80">{contact.lede}</p>
          </header>

          <div className="mt-20 grid gap-16 lg:grid-cols-[minmax(0,38rem)_minmax(0,24rem)] lg:gap-20">
            <ContactForm />

            <aside className="space-y-10">
              <div className="panel p-7">
                <p className="kicker text-accent">{contact.channels.title}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted">{contact.channels.lede}</p>
                <ul className="mt-6 border-t border-veil/10">
                  {SOCIAL.map((item) => (
                    <li key={item.key}>
                      <a
                        href={BRAND.social[item.key]}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="flex items-center justify-between border-b border-veil/10 py-3.5 text-sm text-mist transition-colors hover:text-accent"
                      >
                        {item.label}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <GapPanel items={contact.gaps} />
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
