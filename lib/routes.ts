/**
 * L'arbre du site, en identifiants — rien de la langue ici.
 *
 * Ces listes ne sont pas décoratives : les contenus sont des `Record` indexés
 * par ces identifiants, donc TypeScript refuse de compiler si une page manque
 * dans une langue. C'est le seul garde-fou fiable contre la traduction oubliée.
 *
 * Les identifiants reprennent ceux du site actuel quand ils existent, pour que
 * les anciennes adresses restent redirigeables.
 */

export const DIVISION_SLUGS = [
  "technologie",
  "equipement",
  "supermap-ci",
  "motors",
  "immobilier-btp",
  "ressources-energies",
] as const;
export type DivisionSlug = (typeof DIVISION_SLUGS)[number];

export const SECTOR_SLUGS = [
  "telecoms",
  "energies",
  "secteur-public",
  "industrie-manufacturiere",
  "banque-et-finance",
  "sante",
  "automobile",
  "education",
  "assurance",
  "aeronautique-et-defense",
  "infrastructure-et-transport",
  "environnement",
  "services-conseils",
] as const;
export type SectorSlug = (typeof SECTOR_SLUGS)[number];

export const SUPERMAP_SLUGS = [
  "idesktop-11i",
  "iserver-11i",
  "imobile",
  "imanager-iportal",
  "dev-platform",
] as const;
export type SupermapSlug = (typeof SUPERMAP_SLUGS)[number];

export const GROUP_SLUGS = ["vision", "valeurs", "activites", "direction"] as const;
export type GroupSlug = (typeof GROUP_SLUGS)[number];

export const SENTINEL_SLUGS = ["plateforme-de-securite", "plateforme-de-surveillance"] as const;
export type SentinelSlug = (typeof SENTINEL_SLUGS)[number];

export const paths = {
  home: "/",
  group: (slug: GroupSlug) => `/groupe/${slug}`,
  division: (slug: DivisionSlug) => `/divisions/${slug}`,
  sector: (slug: SectorSlug) => `/secteurs/${slug}`,
  supermap: (slug: SupermapSlug) => `/supermap/${slug}`,
  sentinel: "/sentinel",
  sentinelPlatform: (slug: SentinelSlug) => `/sentinel/${slug}`,
  contact: "/contact",
};

/**
 * Ancres de la page d'accueil. La page est une expérience continue : y revenir
 * par une ancre doit poser la scène au bon endroit, pas la rembobiner.
 */
export const ANCHORS = {
  groupe: "groupe",
  divisions: "divisions",
  supermap: "supermap",
  sentinel: "sentinel",
  secteurs: "secteurs",
  evenements: "evenements",
  contact: "contact",
} as const;
