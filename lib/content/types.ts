/**
 * Les formes du contenu. Aucun texte ici : seulement ce qu'une page a le droit
 * de contenir.
 *
 * `gaps` mérite un mot. Le site actuel a des pages entières qui répondent
 * « This Page Does Not Exist » : chiffres, références, coordonnées et biographies
 * n'existent nulle part. Plutôt que d'inventer du plausible, chaque page porte
 * la liste de ce qui manque, et l'affiche. Une section sans contenu réel se
 * signale — elle ne se remplit pas de faux.
 */

export type Fact = {
  readonly value: string;
  readonly label: string;
  /** Précision affichée en petit sous le repère, si le chiffre demande un cadre. */
  readonly note?: string;
};

export type Block = {
  readonly heading: string;
  readonly body: string;
  readonly bullets?: readonly string[];
};

/** Une page intérieure, quelle que soit sa famille. */
export type Article = {
  /** Sur-titre : la famille à laquelle la page appartient. */
  readonly kicker: string;
  readonly title: string;
  /** Chapô : une phrase, deux au maximum. */
  readonly lede: string;
  readonly blocks: readonly Block[];
  readonly facts?: readonly Fact[];
  /** Ce que seul le groupe peut fournir. Affiché tel quel. */
  readonly gaps?: readonly string[];
};

/** Une division, telle qu'elle apparaît sur l'accueil et sur sa propre page. */
export type Division = Article & {
  /** Nom court, pour les listes et la navigation. */
  readonly name: string;
  /** Une ligne : ce que fait la division, sans adjectif. */
  readonly line: string;
  /** Les lignes de métier nommées par le site actuel. */
  readonly offers: readonly string[];
};

export type Sector = {
  readonly name: string;
  readonly lede: string;
  readonly blocks: readonly Block[];
  readonly gaps?: readonly string[];
};

export type Product = Article & {
  readonly name: string;
  readonly line: string;
};
