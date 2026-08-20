/**
 * La géométrie de la scène : projection, échantillonnage du nuage de points,
 * construction du maillage. Tout est calculé une fois, à l'initialisation, et
 * relu ensuite à chaque frame — la boucle de rendu ne fait plus que des
 * interpolations.
 */
import { CITIES, LAYER_OF_DISTRICT, SCENE } from "@/lib/config";
import { seeded } from "@/lib/math";
import { DISTRICTS, TERRITORY_BBOX } from "@/lib/territory-data";

const [WEST, SOUTH, EAST, NORTH] = TERRITORY_BBOX;
const MID_LON = (WEST + EAST) / 2;
const MID_LAT = (SOUTH + NORTH) / 2;
/** Un seul diviseur pour les deux axes : le pays n'est pas déformé. */
const SPAN = Math.max(EAST - WEST, NORTH - SOUTH);

/**
 * Degrés vers « monde » : un carré centré sur le pays, y vers le bas comme à
 * l'écran. Le territoire y occupe au plus [-0,5 ; 0,5].
 */
export function toWorld(lon: number, lat: number): [number, number] {
  return [(lon - MID_LON) / SPAN, -(lat - MID_LAT) / SPAN];
}

export type DistrictShape = {
  readonly name: string;
  /** Anneau projeté, aplati : [x, y, x, y, ...]. */
  readonly ring: Float32Array;
  readonly centroid: readonly [number, number];
  readonly bbox: readonly [number, number, number, number];
  /** Aire dans le monde projeté, pour pondérer l'échantillonnage. */
  readonly area: number;
  /** Plan oblique auquel ce district appartient dans la vue « couches ». */
  readonly layer: number;
};

function buildShapes(): DistrictShape[] {
  return DISTRICTS.map((district) => {
    const count = district.ring.length / 2;
    const ring = new Float32Array(district.ring.length);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < count; i += 1) {
      const [x, y] = toWorld(district.ring[i * 2], district.ring[i * 2 + 1]);
      ring[i * 2] = x;
      ring[i * 2 + 1] = y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    let twice = 0;
    for (let i = 0, j = count - 1; i < count; j = i, i += 1) {
      twice += ring[j * 2] * ring[i * 2 + 1] - ring[i * 2] * ring[j * 2 + 1];
    }
    return {
      name: district.name,
      ring,
      centroid: toWorld(district.centroid[0], district.centroid[1]),
      bbox: [minX, minY, maxX, maxY] as const,
      area: Math.abs(twice) / 2,
      layer: LAYER_OF_DISTRICT[district.name] ?? 0,
    };
  });
}

export const SHAPES: readonly DistrictShape[] = buildShapes();

/** Villes projetées, dans l'ordre de `CITIES`. */
export const CITY_POINTS = CITIES.map((city) => {
  const [x, y] = toWorld(city.lon, city.lat);
  return { ...city, x, y };
});

/** Lancer de rayon sur un anneau aplati. */
function inRing(ring: Float32Array, x: number, y: number) {
  let inside = false;
  const count = ring.length / 2;
  for (let i = 0, j = count - 1; i < count; j = i, i += 1) {
    const xi = ring[i * 2];
    const yi = ring[i * 2 + 1];
    const xj = ring[j * 2];
    const yj = ring[j * 2 + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export type LandCloud = {
  /** Positions dans le monde projeté, aplaties. */
  readonly xy: Float32Array;
  /** District d'appartenance de chaque point. */
  readonly district: Uint8Array;
};

/**
 * Sème `count` points à l'intérieur du territoire, district par district et
 * proportionnellement à leur surface — sinon Abidjan, minuscule, recevrait
 * autant de points que les Savanes.
 */
export function sampleLand(count: number, seed = 7): LandCloud {
  const random = seeded(seed);
  const xy = new Float32Array(count * 2);
  const district = new Uint8Array(count);

  const total = SHAPES.reduce((sum, shape) => sum + shape.area, 0);
  const cumulative: number[] = [];
  let running = 0;
  for (const shape of SHAPES) {
    running += shape.area / total;
    cumulative.push(running);
  }

  for (let i = 0; i < count; i += 1) {
    const pick = random();
    let index = cumulative.findIndex((bound) => pick <= bound);
    if (index < 0) index = SHAPES.length - 1;
    const shape = SHAPES[index];
    const [minX, minY, maxX, maxY] = shape.bbox;
    let x = shape.centroid[0];
    let y = shape.centroid[1];
    // Rejet borné : un district très concave peut faire échouer longtemps.
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const candidateX = minX + random() * (maxX - minX);
      const candidateY = minY + random() * (maxY - minY);
      if (inRing(shape.ring, candidateX, candidateY)) {
        x = candidateX;
        y = candidateY;
        break;
      }
    }
    xy[i * 2] = x;
    xy[i * 2 + 1] = y;
    district[i] = index;
  }
  return { xy, district };
}

export type Network = {
  /** Indices, dans le nuage, des points promus au rang de sommet. */
  readonly nodes: Uint16Array;
  /** Arêtes, aplaties : [indexA, indexB, ...] dans le repère du nuage. */
  readonly edges: Uint16Array;
};

/**
 * Choisit des sommets bien répartis puis relie chacun à ses plus proches
 * voisins. L'échantillonnage du plus lointain donne une répartition régulière
 * sans grille apparente : un maillage d'ingénieur, pas un damier.
 */
export function buildNetwork(cloud: LandCloud, wanted: number, degree: number): Network {
  const count = cloud.district.length;
  const target = Math.min(wanted, count);
  const nodes = new Uint16Array(target);
  const best = new Float32Array(count).fill(Infinity);

  nodes[0] = 0;
  for (let picked = 1; picked < target; picked += 1) {
    const lastX = cloud.xy[nodes[picked - 1] * 2];
    const lastY = cloud.xy[nodes[picked - 1] * 2 + 1];
    let farthest = 0;
    let farthestDistance = -1;
    for (let i = 0; i < count; i += 1) {
      const dx = cloud.xy[i * 2] - lastX;
      const dy = cloud.xy[i * 2 + 1] - lastY;
      const distance = dx * dx + dy * dy;
      if (distance < best[i]) best[i] = distance;
      if (best[i] > farthestDistance) {
        farthestDistance = best[i];
        farthest = i;
      }
    }
    nodes[picked] = farthest;
  }

  const seen = new Set<number>();
  const edges: number[] = [];
  for (let a = 0; a < target; a += 1) {
    const ax = cloud.xy[nodes[a] * 2];
    const ay = cloud.xy[nodes[a] * 2 + 1];
    const ranked: { index: number; distance: number }[] = [];
    for (let b = 0; b < target; b += 1) {
      if (a === b) continue;
      const dx = cloud.xy[nodes[b] * 2] - ax;
      const dy = cloud.xy[nodes[b] * 2 + 1] - ay;
      ranked.push({ index: b, distance: dx * dx + dy * dy });
    }
    ranked.sort((first, second) => first.distance - second.distance);
    for (let k = 0; k < Math.min(degree, ranked.length); k += 1) {
      const b = ranked[k].index;
      const key = a < b ? a * 65536 + b : b * 65536 + a;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push(nodes[a], nodes[b]);
    }
  }

  return { nodes, edges: Uint16Array.from(edges) };
}

/**
 * Les axes qu'empruntent les particules de la phase « flux ». Ce sont des
 * segments entre villes réelles, tracés en ligne droite : la scène ne prétend
 * pas dessiner un réseau routier, elle dessine des liaisons.
 */
const CORRIDOR_NAMES: readonly (readonly [string, string])[] = [
  ["Abidjan", "Yamoussoukro"],
  ["Yamoussoukro", "Bouaké"],
  ["Bouaké", "Korhogo"],
  ["Abidjan", "San-Pédro"],
  ["Abidjan", "Abengourou"],
  ["Yamoussoukro", "Daloa"],
  ["Daloa", "Man"],
  ["Bouaké", "Bondoukou"],
  ["Daloa", "San-Pédro"],
  ["Korhogo", "Odienné"],
];

export const CORRIDORS = CORRIDOR_NAMES.map(([from, to]) => {
  const a = CITY_POINTS.find((city) => city.name === from)!;
  const b = CITY_POINTS.find((city) => city.name === to)!;
  return { from: a, to: b };
});

/** Le nuage complet, construit une fois par catégorie de taille d'écran. */
export function buildCloud(compact: boolean) {
  const points = compact ? SCENE.pointsMobile : SCENE.points;
  const cloud = sampleLand(points);
  const network = buildNetwork(cloud, compact ? SCENE.nodesMobile : SCENE.nodes, SCENE.degree);
  return { cloud, network, points };
}
