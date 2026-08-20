/**
 * Réduit la carte administrative de Côte d'Ivoire à ce que la scène consomme.
 *
 * La source (geoBoundaries ADM1, 14 districts, ~11 000 sommets, 480 ko) est
 * bien trop lourde pour un bundle client. On la simplifie ici, une fois, et on
 * écrit un module TypeScript compact que le site importe directement — pas de
 * `prebuild` à ne jamais oublier, pas de fetch au chargement.
 *
 *   node scripts/prepare-territory.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = resolve(HERE, "../data/geoBoundaries-CIV-ADM1_simplified.geojson");
const TARGET = resolve(HERE, "../lib/territory-data.ts");

/** Tolérance de Douglas–Peucker, en degrés. ~0,01° ≈ 1,1 km. */
const EPSILON = 0.011;
/** Décimales conservées : 3 ≈ 110 m, largement assez à l'échelle d'un pays. */
const PRECISION = 3;

/** Distance perpendiculaire d'un point au segment [a, b]. */
function perpendicular(point, a, b) {
  const [px, py] = point;
  const [ax, ay] = a;
  const [bx, by] = b;
  const dx = bx - ax;
  const dy = by - ay;
  if (dx === 0 && dy === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function simplify(points, epsilon) {
  if (points.length < 3) return points;
  let worst = 0;
  let index = 0;
  const first = points[0];
  const last = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = perpendicular(points[i], first, last);
    if (distance > worst) {
      worst = distance;
      index = i;
    }
  }
  if (worst <= epsilon) return [first, last];
  return [
    ...simplify(points.slice(0, index + 1), epsilon).slice(0, -1),
    ...simplify(points.slice(index), epsilon),
  ];
}

/** Centroïde de surface d'un anneau fermé (formule du polygone, pas la moyenne
 *  des sommets — sur une côte découpée les deux diffèrent de plusieurs km). */
function centroidOf(ring) {
  let twiceArea = 0;
  let x = 0;
  let y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const cross = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    twiceArea += cross;
    x += (ring[j][0] + ring[i][0]) * cross;
    y += (ring[j][1] + ring[i][1]) * cross;
  }
  if (twiceArea === 0) return ring[0];
  return [x / (3 * twiceArea), y / (3 * twiceArea)];
}

function ringArea(ring) {
  let twice = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    twice += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return Math.abs(twice) / 2;
}

const round = (value) => Number(value.toFixed(PRECISION));

/** Un nom de district lisible : la source est en casse de titre approximative. */
const NAMES = {
  "Bas-Sassandra": "Bas-Sassandra",
  Denguele: "Denguélé",
  "District Autonome D'Abidjan": "Abidjan",
  "District Autonome De Yamoussoukro": "Yamoussoukro",
  "Goh-Djiboua": "Gôh-Djiboua",
  Lacs: "Lacs",
  Montagnes: "Montagnes",
  "Sassandra-Marahoue": "Sassandra-Marahoué",
  Savanes: "Savanes",
  "Valle Du Bandama": "Vallée du Bandama",
  Woroba: "Woroba",
  Zanzan: "Zanzan",
  Lagunes: "Lagunes",
  Comoe: "Comoé",
};

const source = JSON.parse(readFileSync(SOURCE, "utf8"));
const districts = [];

for (const feature of source.features) {
  const raw = feature.properties.shapeName;
  const polygons =
    feature.geometry.type === "MultiPolygon"
      ? feature.geometry.coordinates
      : [feature.geometry.coordinates];

  // On ne garde que l'anneau extérieur du plus grand polygone : les îlots
  // lagunaires n'apportent rien à 3 px de large et doublent le poids.
  let best = null;
  for (const polygon of polygons) {
    const outer = polygon[0];
    const area = ringArea(outer);
    if (!best || area > best.area) best = { outer, area };
  }

  const simplified = simplify(best.outer, EPSILON).map(([lon, lat]) => [round(lon), round(lat)]);
  // Un anneau fermé duplique son premier point : inutile pour un tracé bouclé.
  if (
    simplified.length > 1 &&
    simplified[0][0] === simplified[simplified.length - 1][0] &&
    simplified[0][1] === simplified[simplified.length - 1][1]
  ) {
    simplified.pop();
  }

  const [cx, cy] = centroidOf(simplified);
  districts.push({
    name: NAMES[raw] ?? raw,
    centroid: [round(cx), round(cy)],
    ring: simplified.flat(),
    area: best.area,
  });
}

// Du plus vaste au plus petit : l'ordre de dessin met les grands districts en
// premier, les deux districts autonomes (minuscules) par-dessus.
districts.sort((a, b) => b.area - a.area);

let minLon = Infinity;
let minLat = Infinity;
let maxLon = -Infinity;
let maxLat = -Infinity;
for (const district of districts) {
  for (let i = 0; i < district.ring.length; i += 2) {
    minLon = Math.min(minLon, district.ring[i]);
    maxLon = Math.max(maxLon, district.ring[i]);
    minLat = Math.min(minLat, district.ring[i + 1]);
    maxLat = Math.max(maxLat, district.ring[i + 1]);
  }
}

const total = districts.reduce((sum, d) => sum + d.ring.length / 2, 0);

const body = `/**
 * Carte administrative de Côte d'Ivoire — 14 districts.
 *
 * FICHIER GÉNÉRÉ : ne pas éditer à la main.
 * Source : geoBoundaries gbOpen CIV ADM1 (World Bank Group / OCHA Côte d'Ivoire),
 * licence CC BY 4.0. Régénérer avec : node scripts/prepare-territory.mjs
 *
 * Les anneaux sont aplatis en [lon, lat, lon, lat, …] : moitié moins d'objets à
 * parcourir dans la boucle de rendu qu'un tableau de paires.
 */

export const TERRITORY_ATTRIBUTION =
  "Limites administratives : geoBoundaries (gbOpen CIV ADM1) — World Bank Group / OCHA Côte d'Ivoire, CC BY 4.0";

/** [ouest, sud, est, nord] en degrés. */
export const TERRITORY_BBOX: readonly [number, number, number, number] = [${round(minLon)}, ${round(minLat)}, ${round(maxLon)}, ${round(maxLat)}];

export type District = {
  readonly name: string;
  /** Centroïde de surface, en degrés. */
  readonly centroid: readonly [number, number];
  /** Anneau extérieur aplati : [lon, lat, lon, lat, …], non refermé. */
  readonly ring: readonly number[];
};

/** ${districts.length} districts, ${total} sommets au total. */
export const DISTRICTS: readonly District[] = [
${districts
  .map(
    (d) =>
      `  { name: ${JSON.stringify(d.name)}, centroid: [${d.centroid[0]}, ${d.centroid[1]}], ring: [${d.ring.join(",")}] },`,
  )
  .join("\n")}
];
`;

writeFileSync(TARGET, body);
console.log(`${districts.length} districts, ${total} sommets, ${(body.length / 1024).toFixed(1)} ko écrits dans lib/territory-data.ts`);
