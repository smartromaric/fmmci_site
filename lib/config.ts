/**
 * Réglages de la scène et de la marque. Rien de ce fichier n'est de la langue :
 * les textes vivent dans `lib/content`. Régler l'animation, c'est éditer deux
 * nombres ici — pas partir en chasse dans les composants.
 */

export const BRAND = {
  name: "F&MMCI",
  legal: "Fournisseur & Multiservices Maroc Côte d'Ivoire",
  domain: "fmmci.net",
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61557727640309",
    linkedin: "https://www.linkedin.com/company/groupe-f-mmci/",
    tiktok: "https://www.tiktok.com/@fmmci_technologie",
    instagram: "https://www.instagram.com/fmmci_technologie",
    youtube: "https://youtube.com/@FMMCI",
  },
} as const;

/**
 * Découpage du hero épinglé. Chaque intervalle est une fenêtre de progression
 * [début, fin] dans le 0 → 1 du déclencheur.
 */
export const HERO_PHASES = {
  /** Le nuage dérive, encore informe. */
  drift: [0.0, 0.08],
  /** Les points se rassemblent en « F&MMCI ». */
  word: [0.08, 0.26],
  /** Le mot tient, on le lit. */
  hold: [0.26, 0.4],
  /** Le mot se défait, les points partent vers le territoire. */
  land: [0.4, 0.72],
  /** Les frontières des districts se tracent. */
  borders: [0.66, 0.92],
} as const;

/** Réglages de la caméra 2D, phase par phase du hero. */
export const HERO_CAMERA = {
  /** Échelle relative à min(largeur, hauteur) du canvas. */
  zoomWord: 1.02,
  zoomLand: 0.82,
  /** Décalage vertical du territoire, en fraction de hauteur. */
  landOffsetY: 0.02,
} as const;

export const SCENE = {
  /**
   * Nombre de points du nuage. Réduit sur petit écran : c'est le seul coût.
   * En dessous de trois mille, les pleins des lettres du mot-marque tournent au
   * pointillé et le mot cesse de se lire.
   */
  points: 3400,
  pointsMobile: 1400,
  /** Largeur du mot-marque, en fraction de la largeur du canvas. */
  wordWidth: 0.66,
  /** Sommets du réseau : sous-ensemble du nuage relié à ses voisins. */
  nodes: 190,
  nodesMobile: 90,
  /** Voisins reliés par sommet. Au-delà de 3, le maillage devient une bouillie. */
  degree: 3,
  /** Plafond de densité de pixels : au-delà, on paie sans rien voir. */
  maxDpr: 2,
  /** Amplitude de la dérive résiduelle, en fraction d'écran. */
  drift: 0.0022,
  /** Écartement des plans obliques, en fraction de hauteur d'écran. */
  layerSpread: 0.072,
  /** Hauteur maximale des colonnes du bâti, en fraction de hauteur d'écran. */
  columnHeight: 0.075,
  /**
   * Opacité de la scène sur les pages intérieures. Le territoire y est un
   * filigrane : au-delà, il passe devant le texte au lieu de l'accompagner.
   */
  quietAlpha: 0.4,
} as const;

/**
 * Les quatre plans de la vue « couches SIG ». Chaque district est affecté à un
 * plan : ce sont bien les 14 districts réels qui se séparent, pas un découpage
 * décoratif.
 */
export const LAYER_OF_DISTRICT: Record<string, number> = {
  Savanes: 0,
  Zanzan: 0,
  Denguélé: 0,
  Woroba: 1,
  Montagnes: 1,
  "Vallée du Bandama": 1,
  "Sassandra-Marahoué": 2,
  Lacs: 2,
  "Gôh-Djiboua": 2,
  Yamoussoukro: 2,
  "Bas-Sassandra": 3,
  Lagunes: 3,
  Comoé: 3,
  Abidjan: 3,
};

/**
 * Villes principales de Côte d'Ivoire, coordonnées réelles. Elles servent de
 * points d'ancrage à la scène (nœuds du maillage, colonnes du bâti) et de
 * repères de lecture. Ce ne sont pas des implantations du groupe : la carte ne
 * prétend rien sur une présence commerciale.
 */
export const CITIES: readonly { name: string; lon: number; lat: number; major?: boolean }[] = [
  { name: "Abidjan", lon: -4.027, lat: 5.336, major: true },
  { name: "Yamoussoukro", lon: -5.29, lat: 6.827, major: true },
  { name: "Bouaké", lon: -5.03, lat: 7.694, major: true },
  { name: "San-Pédro", lon: -6.637, lat: 4.748, major: true },
  { name: "Korhogo", lon: -5.63, lat: 9.458, major: true },
  { name: "Man", lon: -7.554, lat: 7.412 },
  { name: "Daloa", lon: -6.45, lat: 6.877 },
  { name: "Gagnoa", lon: -5.951, lat: 6.132 },
  { name: "Abengourou", lon: -3.496, lat: 6.73 },
  { name: "Odienné", lon: -7.564, lat: 9.506 },
  { name: "Bondoukou", lon: -2.8, lat: 8.04 },
  { name: "Séguéla", lon: -6.673, lat: 7.961 },
  { name: "Divo", lon: -5.357, lat: 5.837 },
  { name: "Soubré", lon: -6.607, lat: 5.785 },
];

/**
 * Les deux directions vers lesquelles la scène s'ouvre en fin de page. Ce sont
 * les deux aires citées par le groupe : l'Afrique et l'Asie.
 */
export const REACH = [
  // Angles à l'écran, en degrés, y vers le bas : l'Afrique de l'Ouest part vers
  // la gauche, l'Asie vers le nord-est. Une direction plein sud-est enverrait
  // l'arc dans l'océan et hors du cadre.
  { name: "Afrique de l'Ouest", angle: 196, label: "Afrique" },
  { name: "Asie", angle: -32, label: "Asie" },
] as const;
