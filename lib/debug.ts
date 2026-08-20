/**
 * Points d'accroche pour les tests : la scène, le scroll lissé et les
 * progressions sont posés sur `window.__fmmci`. Rien de sensible n'y transite —
 * ce sont les mêmes objets que ceux déjà présents dans le bundle client.
 * Sans ça, les tests ne pourraient qu'assurer « ça compile », jamais « ça
 * affiche la bonne chose ».
 */
export type Handles = Record<string, unknown>;

export function expose(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  const target = window as unknown as { __fmmci?: Handles };
  target.__fmmci = { ...(target.__fmmci ?? {}), [key]: value };
}
