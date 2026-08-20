/**
 * L'état partagé de la scène.
 *
 * Un seul objet est animé — le nuage de points — et il n'a qu'un seul écrivain :
 * la boucle de rendu de `TerritoryStage`. Les sections ne font que *déposer*
 * leur progression ici. Deux animations ne peuvent donc jamais se disputer le
 * même objet.
 */

export type StateKey =
  | "hero"
  | "network"
  | "divisions"
  | "layers"
  | "sentinel"
  | "sectors"
  | "reach";

/**
 * Déclencheurs publiés par les sections. La boucle lit leur `.progress` à
 * chaque frame plutôt que de s'abonner à `onUpdate` : ce callback ne se
 * déclenche que tant que le déclencheur est actif, donc un saut direct vers une
 * ancre laisserait les progressions figées à leur valeur d'initialisation.
 */
export const triggers: Record<StateKey, { progress: number } | null> = {
  hero: null,
  network: null,
  divisions: null,
  layers: null,
  sentinel: null,
  sectors: null,
  reach: null,
};

export const scrollState = {
  /** Hero épinglé : dérive → mot-marque → territoire. */
  hero: 0,
  /** Le maillage se trace entre les sommets. */
  network: 0,
  /** Parcours des six divisions. */
  divisions: 0,
  /** Le territoire se sépare en plans obliques (la vue SIG). */
  layers: 0,
  /** Balayage de surveillance. */
  sentinel: 0,
  /** La carte s'efface derrière la grille des secteurs. */
  sectors: 0,
  /** Retrait final et ouverture vers l'Afrique et l'Asie. */
  reach: 0,

  /** Index de la division mise en avant, -1 si aucune. */
  activeDivision: -1,
  /** Vrai quand la scène est visible : hors écran, la boucle se met en veille. */
  visible: true,
  /** Vrai si le visiteur a demandé moins d'animation. */
  reduced: false,
};

/** Le scroll lissé, exposé pour pouvoir le figer quand une fenêtre modale s'ouvre. */
export const lenisRef: {
  current: { stop: () => void; start: () => void; scrollTo: (target: number | string | HTMLElement, options?: Record<string, unknown>) => void } | null;
} = { current: null };

/** Recopie les progressions publiées dans l'état lu par la boucle. */
export function pullTriggers() {
  for (const key of Object.keys(triggers) as StateKey[]) {
    const trigger = triggers[key];
    if (trigger) scrollState[key] = trigger.progress;
  }
}
