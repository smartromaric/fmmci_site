/** Petites fonctions de scène. Aucune dépendance, testables telles quelles. */

export const clamp = (value: number, min = 0, max = 1) =>
  value < min ? min : value > max ? max : value;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Progression d'une phase : 0 avant `start`, 1 après `end`, linéaire entre les
 * deux. C'est la brique qui transforme « où en est le scroll » en « où en est
 * cette phase-là ».
 */
export const phase = (value: number, [start, end]: readonly [number, number]) =>
  end === start ? (value >= end ? 1 : 0) : clamp((value - start) / (end - start));

/** Adoucissement standard : démarre et finit à vitesse nulle. */
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Monte de 0 à 1 puis redescend : une phase qui « passe ». */
export const bump = (t: number) => Math.sin(clamp(t) * Math.PI);

/**
 * Générateur pseudo-aléatoire déterministe. La scène doit être identique d'un
 * chargement à l'autre, sinon la planche de captures ne compare rien.
 */
export function seeded(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}
