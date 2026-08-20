"use client";

/**
 * Thème et langue. Les deux se posent côté client et survivent au changement
 * de page — la langue ne change pas d'URL, sinon revenir à l'accueil
 * rembobinerait la scène au début.
 *
 * Le prix à connaître : seule la langue prérendue est indexée par les moteurs.
 */
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { CONTENT, type Content } from "@/lib/content";
import * as prefs from "@/lib/prefs";
import type { Locale, Theme } from "@/lib/site-theme";

type ThemeValue = { theme: Theme; setTheme: (next: Theme) => void; toggle: () => void };
type LocaleValue = { locale: Locale; setLocale: (next: Locale) => void; content: Content };

const ThemeContext = createContext<ThemeValue | null>(null);
const LocaleContext = createContext<LocaleValue | null>(null);

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme hors de <Providers>");
  return value;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale hors de <Providers>");
  return value;
}

/** Raccourci : le contenu de la langue courante. */
export function useContent() {
  return useLocale().content;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(prefs.subscribe, prefs.getTheme, prefs.getServerTheme);
  const locale = useSyncExternalStore(prefs.subscribe, prefs.getLocale, prefs.getServerLocale);

  const toggle = useCallback(() => {
    prefs.setTheme(prefs.getTheme() === "dark" ? "light" : "dark");
  }, []);

  const themeValue = useMemo<ThemeValue>(
    () => ({ theme, setTheme: prefs.setTheme, toggle }),
    [theme, toggle],
  );

  const localeValue = useMemo<LocaleValue>(
    () => ({ locale, setLocale: prefs.setLocale, content: CONTENT[locale] }),
    [locale],
  );

  return (
    <ThemeContext.Provider value={themeValue}>
      <LocaleContext.Provider value={localeValue}>{children}</LocaleContext.Provider>
    </ThemeContext.Provider>
  );
}
