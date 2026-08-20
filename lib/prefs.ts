"use client";

/**
 * Thème et langue : deux préférences qui vivent hors de React (localStorage et
 * l'attribut `data-theme` posé avant l'hydratation).
 *
 * Elles sont exposées comme un store externe plutôt que recopiées dans un état
 * par un effet : `useSyncExternalStore` sait rendre l'instantané serveur au
 * premier rendu puis basculer sur l'instantané client, ce qui évite à la fois
 * le décalage d'hydratation et le rendu en cascade.
 */
import {
  DEFAULT_LOCALE,
  DEFAULT_THEME,
  LOCALE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  type Locale,
  type Theme,
} from "@/lib/site-theme";

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const emit = () => listeners.forEach((listener) => listener());

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    // Stockage refusé (navigation privée stricte) : les valeurs par défaut
    // suffisent, la page reste utilisable.
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* la préférence ne vaudra que pour la session */
  }
}

/* `getSnapshot` doit renvoyer la même référence tant que rien n'a changé, sinon
   React boucle. D'où ces deux caches. */
let themeCache: Theme | null = null;
let localeCache: Locale | null = null;

export function getTheme(): Theme {
  if (themeCache) return themeCache;
  const stored = read(THEME_STORAGE_KEY);
  themeCache = stored === "light" || stored === "dark" ? stored : DEFAULT_THEME;
  return themeCache;
}

export function getLocale(): Locale {
  if (localeCache) return localeCache;
  const stored = read(LOCALE_STORAGE_KEY);
  localeCache = stored === "fr" || stored === "en" ? stored : DEFAULT_LOCALE;
  return localeCache;
}

export const getServerTheme = (): Theme => DEFAULT_THEME;
export const getServerLocale = (): Locale => DEFAULT_LOCALE;

export function setTheme(next: Theme) {
  themeCache = next;
  document.documentElement.dataset.theme = next;
  write(THEME_STORAGE_KEY, next);
  emit();
}

export function setLocale(next: Locale) {
  localeCache = next;
  document.documentElement.lang = next;
  write(LOCALE_STORAGE_KEY, next);
  emit();
}
