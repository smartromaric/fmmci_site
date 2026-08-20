"use client";

/**
 * La scène. Un seul canvas, un seul nuage de points, une seule boucle.
 *
 * Toute la page se joue ici : le mot-marque, le territoire, le maillage, les
 * flux, les couches, l'élévation, le retrait. Les sections ne dessinent rien —
 * elles déposent leur progression dans `scrollState`, et cette boucle lit
 * l'ensemble une fois par frame. Un seul écrivain sur l'objet animé : deux
 * animations ne peuvent jamais se disputer le nuage.
 */

import { useEffect, useRef } from "react";
import { DIVISION_SLUGS } from "@/lib/routes";
import { HERO_CAMERA, HERO_PHASES, REACH, SCENE } from "@/lib/config";
import { expose } from "@/lib/debug";
import { sampleGlyphs, waitForFont, type GlyphCloud } from "@/lib/glyphs";
import { bump, clamp, easeInOut, easeOut, lerp, phase, seeded } from "@/lib/math";
import { pullTriggers, scrollState } from "@/lib/scroll-state";
import { buildCloud, CITY_POINTS, CORRIDORS, SHAPES } from "@/lib/territory";

type Rgb = [number, number, number];

type Palette = {
  point: Rgb;
  edge: Rgb;
  border: Rgb;
  accent: Rgb;
  halo: Rgb;
};

type Camera = {
  /** Centre à l'écran, en fraction de largeur et de hauteur. */
  cx: number;
  cy: number;
  /** Échelle, relative à min(largeur, hauteur). */
  scale: number;
  /** Écrasement vertical : la vue en couches se regarde de biais. */
  squash: number;
};

type Resources = {
  points: number;
  cloud: ReturnType<typeof buildCloud>["cloud"];
  network: ReturnType<typeof buildCloud>["network"];
  /** Dispersion initiale, en unités d'écran (1 = min(largeur, hauteur)). */
  drift: Float32Array;
  /** Déphasage du frémissement, un par point. */
  wobble: Float32Array;
  /** Le mot-marque échantillonné. */
  word: GlyphCloud;
  /** Plan oblique de chaque point, via son district. */
  layer: Uint8Array;
  /** Indice du point le plus proche de chaque ville. */
  cityAnchor: Uint16Array;
  /** Familles de police, lues sur `:root` — le canvas n'a pas de variables CSS. */
  mono: string;
};

const DIVISION_COUNT = DIVISION_SLUGS.length;
/** Indices, dans `DIVISION_SLUGS`, des divisions qui pilotent un motif. */
const MOTIF = {
  technologie: DIVISION_SLUGS.indexOf("technologie"),
  equipement: DIVISION_SLUGS.indexOf("equipement"),
  supermap: DIVISION_SLUGS.indexOf("supermap-ci"),
  motors: DIVISION_SLUGS.indexOf("motors"),
  immobilier: DIVISION_SLUGS.indexOf("immobilier-btp"),
  ressources: DIVISION_SLUGS.indexOf("ressources-energies"),
};

function readRgb(styles: CSSStyleDeclaration, name: string, fallback: Rgb): Rgb {
  const raw = styles.getPropertyValue(name).trim();
  if (!raw) return fallback;
  const parts = raw.split(/[\s,]+/).map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return fallback;
  return [parts[0], parts[1], parts[2]];
}

const rgba = ([r, g, b]: Rgb, alpha: number) => `rgba(${r},${g},${b},${alpha})`;

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  return {
    point: readRgb(styles, "--scene-point", [236, 238, 242]),
    edge: readRgb(styles, "--scene-edge", [255, 255, 255]),
    border: readRgb(styles, "--scene-border", [255, 255, 255]),
    accent: readRgb(styles, "--scene-accent", [255, 68, 55]),
    halo: readRgb(styles, "--scene-halo", [228, 3, 17]),
  };
}

function readFamily(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/** Fondu d'une caméra vers une autre. */
function blend(from: Camera, to: Partial<Camera>, t: number): Camera {
  if (t <= 0) return from;
  const eased = easeInOut(clamp(t));
  return {
    cx: lerp(from.cx, to.cx ?? from.cx, eased),
    cy: lerp(from.cy, to.cy ?? from.cy, eased),
    scale: lerp(from.scale, to.scale ?? from.scale, eased),
    squash: lerp(from.squash, to.squash ?? from.squash, eased),
  };
}

export default function TerritoryStage({ mode = "story" }: { mode?: "story" | "quiet" }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvasRef.current;
    const container = hostRef.current;
    if (!element || !container) return;
    // Recopiés dans des constantes déjà réduites : les fonctions imbriquées
    // ci-dessous ne bénéficient pas du rétrécissement de type de la garde.
    const canvas: HTMLCanvasElement = element;
    const host: HTMLDivElement = container;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let width = 0;
    let height = 0;
    let unit = 0;
    let palette = readPalette();
    let resources: Resources | null = null;
    let frame = 0;
    let disposed = false;
    /** Intensité courante de chaque motif de division, lissée dans le temps. */
    const motifs = new Float32Array(DIVISION_COUNT);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollState.reduced = reduced;

    /* ------------------------------------------------------------------ *
     * Construction — une fois, puis à chaque bascule mobile / bureau.
     * ------------------------------------------------------------------ */
    function build(compact: boolean): Resources {
      const { cloud, network, points } = buildCloud(compact);
      const random = seeded(1337);
      const drift = new Float32Array(points * 2);
      const wobble = new Float32Array(points);
      for (let i = 0; i < points; i += 1) {
        // Une dispersion en anneau plutôt qu'un disque : le centre reste
        // dégagé, le mot-marque s'y compose sans avoir à chasser des points.
        const angle = random() * Math.PI * 2;
        const radius = 0.34 + Math.sqrt(random()) * 0.72;
        drift[i * 2] = Math.cos(angle) * radius * 1.32;
        drift[i * 2 + 1] = Math.sin(angle) * radius * 0.82;
        wobble[i] = random() * Math.PI * 2;
      }

      const layer = new Uint8Array(points);
      for (let i = 0; i < points; i += 1) {
        layer[i] = SHAPES[cloud.district[i]]?.layer ?? 0;
      }

      // Chaque ville s'accroche au point du nuage le plus proche : les colonnes
      // et les nœuds se posent alors sur la matière, pas à côté.
      const cityAnchor = new Uint16Array(CITY_POINTS.length);
      CITY_POINTS.forEach((city, index) => {
        let best = 0;
        let bestDistance = Infinity;
        for (let i = 0; i < points; i += 1) {
          const dx = cloud.xy[i * 2] - city.x;
          const dy = cloud.xy[i * 2 + 1] - city.y;
          const distance = dx * dx + dy * dy;
          if (distance < bestDistance) {
            bestDistance = distance;
            best = i;
          }
        }
        cityAnchor[index] = best;
      });

      return {
        points,
        cloud,
        network,
        drift,
        wobble,
        layer,
        cityAnchor,
        word: { xy: new Float32Array(points * 2), ratio: 0.3 },
        mono: readFamily("--font-mono", "ui-monospace, monospace"),
      };
    }

    async function loadWordmark(target: Resources) {
      const display = readFamily("--font-display", "system-ui, sans-serif");
      const font = `800 ${180}px ${display}`;
      await waitForFont(font);
      if (disposed) return;
      target.word = sampleGlyphs("F&MMCI", target.points, font);
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, SCENE.maxDpr);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      unit = Math.min(width, height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const compact = width < 820;
      if (!resources || (resources.points === SCENE.pointsMobile) !== compact) {
        resources = build(compact);
        void loadWordmark(resources);
      }
      if (mode === "quiet") draw(0);
    }

    /* ------------------------------------------------------------------ *
     * Le rendu.
     * ------------------------------------------------------------------ */
    function draw(time: number) {
      if (!resources || !context) return;
      const ctx = context;
      const res = resources;
      const seconds = time / 1000;
      ctx.clearRect(0, 0, width, height);

      // --- État lu, jamais écouté ------------------------------------------
      const quiet = mode === "quiet";
      const hero = quiet ? 1 : scrollState.hero;
      const network = quiet ? 0.55 : scrollState.network;
      const divisions = quiet ? 0 : scrollState.divisions;
      const layers = quiet ? 0 : scrollState.layers;
      const sentinel = quiet ? 0 : scrollState.sentinel;
      const sectors = quiet ? 0 : scrollState.sectors;
      const reach = quiet ? 0 : scrollState.reach;

      const tWord = easeInOut(phase(hero, HERO_PHASES.word));
      const tLand = easeInOut(phase(hero, HERO_PHASES.land));
      const tBorders = easeOut(phase(hero, HERO_PHASES.borders));

      // Motifs : chaque division tire son propre trait. La valeur cible est
      // binaire, la valeur affichée la rejoint doucement — sans ça, chaque
      // changement de division serait un clignotement.
      const approach = reduced || quiet ? 1 : 0.075;
      for (let i = 0; i < DIVISION_COUNT; i += 1) {
        const target = scrollState.activeDivision === i ? 1 : 0;
        motifs[i] += (target - motifs[i]) * approach;
      }

      // --- Caméra : une chaîne de fondus, dans l'ordre des sections ---------
      // Chaque `progress` vaut 0 avant sa section et reste à 1 après : la chaîne
      // de fondus est donc continue, sans avoir à savoir où l'on se trouve.
      const compact = width < 900;
      let camera: Camera = compact
        ? {
            // Sur téléphone, le territoire monte : le titre a besoin de la
            // moitié basse de l'écran, sinon il se lit sur les points.
            cx: 0.5,
            cy: lerp(0.5, 0.31, tLand),
            scale: lerp(HERO_CAMERA.zoomWord, 0.56, tLand),
            squash: 1,
          }
        : {
            cx: 0.5,
            cy: 0.5 + HERO_CAMERA.landOffsetY,
            scale: lerp(HERO_CAMERA.zoomWord, HERO_CAMERA.zoomLand, tLand),
            squash: 1,
          };
      camera = blend(camera, compact ? {} : { scale: HERO_CAMERA.zoomLand * 1.04 }, network);
      camera = blend(
        camera,
        compact ? { cx: 0.5, cy: 0.3, scale: 0.5 } : { cx: 0.68, cy: 0.52, scale: 0.78 },
        divisions,
      );
      camera = blend(
        camera,
        compact
          ? { cx: 0.5, cy: 0.32, scale: 0.46, squash: 0.66 }
          : { cx: 0.5, cy: 0.46, scale: 0.62, squash: 0.66 },
        layers,
      );
      camera = blend(camera, { cx: 0.5, cy: compact ? 0.32 : 0.5, scale: 0.72, squash: 1 }, sentinel);
      camera = blend(camera, { scale: 0.88 }, sectors);
      // Le retrait monte la scène : les deux arcs doivent trouver de la place
      // au-dessus du titre, pas le traverser.
      camera = blend(
        camera,
        compact ? { cx: 0.5, cy: 0.22, scale: 0.26 } : { cx: 0.6, cy: 0.3, scale: 0.3 },
        reach,
      );

      // Les pages intérieures : le territoire devient un filigrane, poussé hors
      // de la colonne de texte.
      if (quiet) {
        camera = compact
          ? { cx: 0.5, cy: 0.26, scale: 0.44, squash: 1 }
          : { cx: 0.76, cy: 0.44, scale: 0.52, squash: 1 };
      }

      const originX = width * camera.cx;
      const originY = height * camera.cy;
      const scale = unit * camera.scale;

      // Opacité générale : la carte s'efface derrière la grille des secteurs,
      // puis revient pour le retrait final.
      const sceneAlpha = quiet
        ? SCENE.quietAlpha
        : lerp(lerp(1, 0.14, easeInOut(sectors)), 1, easeInOut(reach));
      if (sceneAlpha <= 0.02) return;

      // Séparation des plans obliques. Le motif « Couches » de la division
      // SuperMap l'amorce, la section SuperMap l'ouvre en grand — puis SENTINEL
      // les recolle. Sans ce retour à zéro, le territoire finissait la page en
      // quatre morceaux, et le retrait ressemblait à des débris.
      const layerOpen = Math.max(
        easeInOut(layers) * (1 - easeInOut(sentinel)),
        motifs[MOTIF.supermap] * 0.7,
      );
      const spread = height * SCENE.layerSpread * layerOpen;

      const layerOffset = (index: number) => {
        const step = index - 1.5;
        return { dx: step * spread * 0.5, dy: step * spread * 1.18 };
      };

      const project = (worldX: number, worldY: number, layerIndex: number) => {
        const { dx, dy } = layerOffset(layerIndex);
        return {
          x: originX + worldX * scale + dx,
          y: originY + worldY * scale * camera.squash + dy,
        };
      };

      /* ---------------- Frontières des districts ------------------------- */
      const borderAlpha =
        sceneAlpha * tBorders * lerp(0.3, 0.78, layerOpen);
      if (borderAlpha > 0.01) {
        ctx.lineWidth = 1;
        for (const shape of SHAPES) {
          const { dx, dy } = layerOffset(shape.layer);
          ctx.beginPath();
          const count = shape.ring.length / 2;
          for (let i = 0; i < count; i += 1) {
            const x = originX + shape.ring[i * 2] * scale + dx;
            const y = originY + shape.ring[i * 2 + 1] * scale * camera.squash + dy;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.strokeStyle = rgba(palette.border, borderAlpha * 0.42);
          ctx.stroke();
          // Sous la vue en couches, chaque plan reçoit un voile : c'est ce qui
          // fait lire une pile plutôt qu'un empilement de fils.
          if (spread > 1) {
            ctx.fillStyle = rgba(palette.border, borderAlpha * 0.05);
            ctx.fill();
          }
        }
      }

      /* ---------------- Maillage ---------------------------------------- */
      const meshAlpha =
        sceneAlpha *
        Math.max(easeInOut(network) * 0.5, motifs[MOTIF.equipement]) *
        // Les aretes relient des points de plans differents : des que les plans
        // s ecartent, elles se lisent comme des fils tendus dans le vide.
        (1 - layerOpen);
      if (meshAlpha > 0.01) {
        const edges = res.network.edges;
        // Le maillage se tisse : au début de la section, seule une part des
        // arêtes est tracée. On avance dans la liste, on ne fait pas apparaître
        // tout d'un coup.
        const drawn = Math.floor((edges.length / 2) * clamp(easeOut(network) * 1.15));
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(palette.edge, meshAlpha * 0.3);
        ctx.beginPath();
        for (let e = 0; e < drawn; e += 1) {
          const a = edges[e * 2];
          const b = edges[e * 2 + 1];
          const pa = project(res.cloud.xy[a * 2], res.cloud.xy[a * 2 + 1], res.layer[a]);
          const pb = project(res.cloud.xy[b * 2], res.cloud.xy[b * 2 + 1], res.layer[b]);
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
        }
        ctx.stroke();

        // Les sommets, plus francs que le reste du nuage.
        ctx.fillStyle = rgba(palette.accent, meshAlpha * 0.85);
        for (let n = 0; n < res.network.nodes.length; n += 1) {
          const index = res.network.nodes[n];
          const p = project(res.cloud.xy[index * 2], res.cloud.xy[index * 2 + 1], res.layer[index]);
          const pulse = reduced ? 1 : 0.75 + 0.25 * Math.sin(seconds * 1.6 + res.wobble[index]);
          const size = 1.7 * pulse;
          ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
        }
      }

      /* ---------------- Le nuage ---------------------------------------- */
      const wordPx = Math.min(width * SCENE.wordWidth, height * 1.5);
      const wobbleAmp = reduced ? 0 : SCENE.drift * unit * (1 - 0.72 * tLand);
      const pointAlpha = sceneAlpha * lerp(0.55, 0.95, tWord);
      ctx.fillStyle = rgba(palette.point, pointAlpha);

      // Les points grossissent le temps du mot-marque : c'est ce qui fait que
      // les lettres se lisent comme des pleins et non comme des constellations.
      const pointSize = lerp(lerp(1.45, 1.95, tWord), 1.15, tLand) * (width < 820 ? 1.15 : 1);
      const half = pointSize / 2;

      for (let i = 0; i < res.points; i += 1) {
        const driftX = originX + res.drift[i * 2] * unit * 0.62;
        const driftY = originY + res.drift[i * 2 + 1] * unit * 0.62;
        const wordX = width * 0.5 + res.word.xy[i * 2] * wordPx;
        const wordY = height * 0.5 + res.word.xy[i * 2 + 1] * wordPx;
        const land = project(res.cloud.xy[i * 2], res.cloud.xy[i * 2 + 1], res.layer[i]);

        let x = lerp(driftX, wordX, tWord);
        let y = lerp(driftY, wordY, tWord);
        x = lerp(x, land.x, tLand);
        y = lerp(y, land.y, tLand);

        if (wobbleAmp > 0) {
          const t = seconds * 0.55 + res.wobble[i];
          x += Math.cos(t) * wobbleAmp;
          y += Math.sin(t * 1.23) * wobbleAmp;
        }

        ctx.fillRect(x - half, y - half, pointSize, pointSize);
      }

      /* ---------------- Flux ------------------------------------------- */
      const fluxAlpha = sceneAlpha * motifs[MOTIF.motors] * tLand;
      if (fluxAlpha > 0.01) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba(palette.accent, fluxAlpha * 0.35);
        ctx.beginPath();
        for (const corridor of CORRIDORS) {
          const a = project(corridor.from.x, corridor.from.y, 3);
          const b = project(corridor.to.x, corridor.to.y, 3);
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();

        ctx.fillStyle = rgba(palette.accent, fluxAlpha);
        CORRIDORS.forEach((corridor, index) => {
          const a = project(corridor.from.x, corridor.from.y, 3);
          const b = project(corridor.to.x, corridor.to.y, 3);
          for (let k = 0; k < 3; k += 1) {
            const offset = (index * 0.13 + k / 3 + (reduced ? 0.5 : seconds * 0.22)) % 1;
            const x = lerp(a.x, b.x, offset);
            const y = lerp(a.y, b.y, offset);
            ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
          }
        });
      }

      /* ---------------- Élévation --------------------------------------- */
      const riseAlpha = sceneAlpha * motifs[MOTIF.immobilier] * tLand;
      if (riseAlpha > 0.01) {
        const maxHeight = height * SCENE.columnHeight;
        ctx.lineWidth = 1.6;
        CITY_POINTS.forEach((city, index) => {
          const anchor = res.cityAnchor[index];
          const base = project(city.x, city.y, res.layer[anchor]);
          const grow = city.major ? 1 : 0.55;
          const columnHeight = maxHeight * grow * riseAlpha;
          ctx.strokeStyle = rgba(palette.accent, riseAlpha * (city.major ? 0.9 : 0.45));
          ctx.beginPath();
          ctx.moveTo(base.x, base.y);
          ctx.lineTo(base.x, base.y - columnHeight);
          ctx.stroke();
          ctx.fillStyle = rgba(palette.accent, riseAlpha);
          ctx.fillRect(base.x - 1.6, base.y - columnHeight - 1.6, 3.2, 3.2);
        });
      }

      /* ---------------- Signal ------------------------------------------ */
      const signalAlpha = sceneAlpha * motifs[MOTIF.technologie] * tLand;
      if (signalAlpha > 0.01) {
        const cycle = reduced ? 0.55 : (seconds * 0.42) % 1;
        for (const city of CITY_POINTS) {
          if (!city.major) continue;
          const p = project(city.x, city.y, 3);
          const radius = unit * 0.02 + cycle * unit * 0.14;
          ctx.strokeStyle = rgba(palette.accent, signalAlpha * (1 - cycle) * 0.7);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      /* ---------------- Ressources -------------------------------------- */
      const resourceAlpha = sceneAlpha * motifs[MOTIF.ressources] * tLand;
      if (resourceAlpha > 0.01) {
        // Les districts s'allument à tour de rôle : la matière est ailleurs
        // que dans les villes, et se lit district par district.
        SHAPES.forEach((shape, index) => {
          const wave = reduced
            ? 0.5
            : 0.5 + 0.5 * Math.sin(seconds * 0.9 - index * 0.6);
          const { dx, dy } = layerOffset(shape.layer);
          ctx.beginPath();
          const count = shape.ring.length / 2;
          for (let i = 0; i < count; i += 1) {
            const x = originX + shape.ring[i * 2] * scale + dx;
            const y = originY + shape.ring[i * 2 + 1] * scale * camera.squash + dy;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fillStyle = rgba(palette.halo, resourceAlpha * 0.1 * wave);
          ctx.fill();
        });
      }

      /* ---------------- Balayage SENTINEL -------------------------------- */
      const sweepAlpha = sceneAlpha * bump(sentinel) * tLand;
      if (sweepAlpha > 0.01) {
        const angle = reduced ? -Math.PI / 3 : seconds * 0.9;
        const radius = unit * 0.62;
        const gradient = ctx.createConicGradient(angle, originX, originY);
        gradient.addColorStop(0, rgba(palette.accent, sweepAlpha * 0.3));
        gradient.addColorStop(0.08, rgba(palette.accent, 0));
        gradient.addColorStop(1, rgba(palette.accent, 0));
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(originX, originY, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = rgba(palette.accent, sweepAlpha * 0.35);
        ctx.lineWidth = 1;
        for (let ring = 1; ring <= 3; ring += 1) {
          ctx.beginPath();
          ctx.arc(originX, originY, (radius * ring) / 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      /* ---------------- Villes ------------------------------------------ */
      const cityAlpha =
        sceneAlpha *
        tLand *
        Math.max(
          easeInOut(network) * 0.9,
          motifs[MOTIF.motors],
          motifs[MOTIF.immobilier],
          motifs[MOTIF.technologie],
        ) *
        (1 - easeInOut(reach));
      if (cityAlpha > 0.05 && width >= 640) {
        ctx.font = `500 10px ${res.mono}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        for (const city of CITY_POINTS) {
          if (!city.major) continue;
          const p = project(city.x, city.y, 3);
          ctx.fillStyle = rgba(palette.point, cityAlpha * 0.75);
          ctx.fillText(city.name.toUpperCase(), p.x + 8, p.y);
          ctx.fillStyle = rgba(palette.accent, cityAlpha);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* ---------------- Retrait : Afrique, Asie -------------------------- */
      const reachAlpha = easeInOut(reach);
      if (reachAlpha > 0.01) {
        const abidjan = CITY_POINTS.find((city) => city.name === "Abidjan")!;
        const origin = project(abidjan.x, abidjan.y, 3);
        ctx.font = `500 11px ${res.mono}`;
        ctx.textBaseline = "middle";
        for (const target of REACH) {
          const radians = (target.angle * Math.PI) / 180;
          const distance = unit * 0.4 * reachAlpha;
          const endX = origin.x + Math.cos(radians) * distance;
          const endY = origin.y + Math.sin(radians) * distance;
          const midX = (origin.x + endX) / 2 - Math.sin(radians) * distance * 0.22;
          const midY = (origin.y + endY) / 2 + Math.cos(radians) * distance * 0.22;

          ctx.strokeStyle = rgba(palette.accent, reachAlpha * 0.75);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(origin.x, origin.y);
          ctx.quadraticCurveTo(midX, midY, endX, endY);
          ctx.stroke();

          ctx.fillStyle = rgba(palette.accent, reachAlpha);
          ctx.beginPath();
          ctx.arc(endX, endY, 3, 0, Math.PI * 2);
          ctx.fill();

          const toLeft = Math.cos(radians) < 0;
          ctx.textAlign = toLeft ? "right" : "left";
          ctx.fillStyle = rgba(palette.point, reachAlpha * 0.85);
          ctx.fillText(target.label.toUpperCase(), endX + (toLeft ? -10 : 10), endY);
        }
      }
    }

    /* ------------------------------------------------------------------ *
     * La boucle. Une seule, et elle s'arrête quand la scène sort de l'écran.
     * ------------------------------------------------------------------ */
    function tick(time: number) {
      frame = requestAnimationFrame(tick);
      if (!scrollState.visible) return;
      pullTriggers();
      draw(time);
    }

    resize();
    if (mode === "story") frame = requestAnimationFrame(tick);

    const onResize = () => {
      resize();
      if (mode === "story") draw(performance.now());
    };
    window.addEventListener("resize", onResize);

    // Le thème change les couleurs de la scène : sans cette relecture, le nuage
    // resterait blanc sur fond blanc.
    const themeWatcher = new MutationObserver(() => {
      palette = readPalette();
      if (mode === "quiet") draw(0);
    });
    themeWatcher.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Hors écran, une scène animée coûte le même GPU qu'à l'écran.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        scrollState.visible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    watcher.observe(host);

    expose("stage", {
      palette: () => palette,
      camera: () => ({ width, height, unit }),
      points: () => resources?.points ?? 0,
      wordSampled: () => (resources ? resources.word.xy.some((value) => value !== 0) : false),
    });
    expose("state", scrollState);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      themeWatcher.disconnect();
      watcher.disconnect();
    };
  }, [mode]);

  return (
    <div
      ref={hostRef}
      id="territory-stage"
      data-testid="territory-stage"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <canvas ref={canvasRef} className="stage-fill" />
      <div className="stage-vignette grain pointer-events-none absolute inset-0" />
    </div>
  );
}
