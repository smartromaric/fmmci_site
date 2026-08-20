import { en } from "@/lib/content/en";
import { fr, type Content } from "@/lib/content/fr";
import { DEFAULT_LOCALE, type Locale } from "@/lib/site-theme";

export type { Content };
export { DEFAULT_LOCALE };
export type { Locale };

export const CONTENT: Record<Locale, Content> = { fr, en };

export const LOCALES: readonly Locale[] = ["fr", "en"];

/** Le contenu prérendu : seule cette langue est indexée par les moteurs. */
export const DEFAULT_CONTENT = CONTENT[DEFAULT_LOCALE];
