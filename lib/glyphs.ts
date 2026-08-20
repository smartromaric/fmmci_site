/**
 * Échantillonne un texte pour en faire un nuage de points.
 *
 * Le mot-marque de la scène n'est pas une image : c'est le nuage lui-même qui
 * se range en « F&MMCI ». On rastérise le texte hors écran, on lit ses pixels
 * opaques, on en tire des positions.
 *
 * Piège : si la police n'est pas encore chargée au moment de la rastérisation,
 * le navigateur dessine dans une police de repli et le nuage prend la mauvaise
 * forme, sans la moindre erreur. `waitForFont` est donc obligatoire avant
 * l'appel.
 */
import { seeded } from "@/lib/math";

/** Hauteur de rastérisation : au-delà, on paie sans gagner en précision. */
const RASTER_HEIGHT = 220;
/** Seuil d'opacité au-dessus duquel un pixel compte comme « dans la lettre ». */
const ALPHA_THRESHOLD = 140;

export type GlyphCloud = {
  /** Positions aplaties, centrées sur l'origine, largeur du mot = 1. */
  readonly xy: Float32Array;
  /** Hauteur du mot rapportée à sa largeur. */
  readonly ratio: number;
};

/**
 * Attend que la police soit réellement disponible. `document.fonts.ready` seul
 * ne suffit pas : il se résout aussi quand aucune police n'a encore été
 * demandée pour cette taille.
 */
export async function waitForFont(font: string) {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await document.fonts.load(font, "F&MMCI");
    await document.fonts.ready;
  } catch {
    // Police indisponible : le nuage se formera dans la police de repli.
    // Mieux vaut un mot-marque approximatif qu'une scène qui ne démarre pas.
  }
}

export function sampleGlyphs(text: string, count: number, font: string, seed = 21): GlyphCloud {
  const empty = { xy: new Float32Array(count * 2), ratio: 0.3 };
  if (typeof document === "undefined") return empty;

  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) return empty;
  measure.font = font;
  const metrics = measure.measureText(text);
  const width = Math.ceil(metrics.width);
  if (width <= 0) return empty;

  const canvas = document.createElement("canvas");
  canvas.width = width + 8;
  canvas.height = RASTER_HEIGHT;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return empty;

  context.font = font;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#fff";
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const hits: number[] = [];
  let minX = canvas.width;
  let maxX = 0;
  let minY = canvas.height;
  let maxY = 0;
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      if (data[(y * canvas.width + x) * 4 + 3] < ALPHA_THRESHOLD) continue;
      hits.push(x, y);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const total = hits.length / 2;
  if (total === 0) return empty;

  const boxWidth = Math.max(1, maxX - minX);
  const boxHeight = Math.max(1, maxY - minY);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  const random = seeded(seed);
  const xy = new Float32Array(count * 2);
  for (let i = 0; i < count; i += 1) {
    const pick = Math.floor(random() * total);
    // Un demi-pixel de bruit : sans lui, les points se rangent en lignes de
    // scan bien visibles sur les pleins des lettres.
    xy[i * 2] = (hits[pick * 2] + random() - 0.5 - centerX) / boxWidth;
    xy[i * 2 + 1] = (hits[pick * 2 + 1] + random() - 0.5 - centerY) / boxWidth;
  }

  return { xy, ratio: boxHeight / boxWidth };
}
