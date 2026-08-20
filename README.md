# F&MMCI — refonte du site vitrine

Refonte de [fmmci.net](https://fmmci.net) : une page d'accueil qui est une seule
expérience continue, plus trente-deux pages intérieures.

Le scroll ne fait pas défiler des blocs. Il avance dans une animation : un nuage
de points se range en « F&MMCI », migre vers la Côte d'Ivoire, se maille, se
sépare en quatre plans — les quatorze districts réels du pays — puis se recolle
et s'ouvre vers l'Afrique et l'Asie.

## Démarrer

```bash
npm install
npm run dev          # http://localhost:3210
```

| Commande | Ce qu'elle fait |
| --- | --- |
| `npm run dev` | serveur de développement, port 3210 |
| `npm run build` | construction ; 33 pages prérendues |
| `npm run typecheck` | TypeScript seul |
| `npm run test` | toute la suite Playwright |
| `npm run test:shots` | la planche de captures → `tests/screenshots/` |

La planche de captures ne vérifie rien : elle produit une image par moment clé.
C'est l'outil de réglage. On modifie deux nombres dans `lib/config.ts`, on
relance, **on ouvre les images**.

## Ce qui est vrai, et ce qui manque

Tout le contenu vient de la page d'accueil de fmmci.net — la seule page du site
actuel qui réponde. Les pages intérieures, page contact comprise, renvoient
« This Page Does Not Exist ».

Rien n'a été inventé pour combler ces trous. Chaque page porte la liste de ce
qui lui manque, dans le champ `gaps` de `lib/content/fr.ts`, et l'affiche dans un
bloc rouge en pointillés. **Ce bloc est destiné à la préproduction** : il
disparaît de lui-même dès que le champ est vidé.

Manques principaux, par ordre d'urgence :

1. **Coordonnées.** Aucune adresse, aucun téléphone, aucune adresse e-mail n'est
   vérifiable aujourd'hui. Le seul canal attesté est la page LinkedIn.
2. **Mentions légales.** Forme juridique, immatriculation, directeur de
   publication.
3. **Références.** Aucun projet livré n'est documenté nulle part.
4. **Vision, valeurs, direction.** Trois pages qui n'existent que dans la
   navigation du site actuel.

## Brancher le formulaire de contact

Tant que la variable d'environnement `CONTACT_WEBHOOK_URL` est absente, la route
`/api/contact` répond `503 { code: "not_configured" }` et le formulaire annonce
que la réception n'est pas branchée. Il n'affiche **jamais** un faux accusé
d'envoi : un message perdu en silence coûte plus cher qu'un formulaire qui admet
ne pas être prêt.

```bash
# .env.local
CONTACT_WEBHOOK_URL="https://…"
```

La route valide le nom, l'adresse e-mail et le message, borne les longueurs, puis
transmet le tout en JSON.

## Cartographie

Les quatorze districts viennent de **geoBoundaries** (gbOpen CIV ADM1 — World
Bank Group / OCHA Côte d'Ivoire), sous licence **CC BY 4.0**. L'attribution en
pied de page est une condition de la licence : elle ne se retire pas.

Le fichier `lib/territory-data.ts` est généré depuis
`data/geoBoundaries-CIV-ADM1_simplified.geojson` :

```bash
node scripts/prepare-territory.mjs
```

Les coordonnées de villes utilisées par la scène sont des positions
géographiques réelles, listées dans `lib/config.ts`. Elles servent de repères de
lecture — **elles n'affirment aucune implantation du groupe**.

## Structure

```
app/                 routes ; 33 pages, une route API
components/
  TerritoryStage.tsx l'objet unique et l'unique boucle de rendu
  hero/Hero.tsx      le hero épinglé
  sections/          les sept sections de l'accueil
  site/              navigation, pied de page, gabarit des pages intérieures
lib/
  config.ts          phases, caméra, réglages de la scène — rien de la langue
  content/           fr.ts (référence), en.ts, types.ts
  scroll-state.ts    l'état partagé et les déclencheurs publiés
  territory.ts       projection, échantillonnage, maillage
  glyphs.ts          le mot-marque échantillonné depuis un canvas hors écran
scripts/             génération des données géographiques
tests/               la suite, et la planche de captures
docs/playbook.md     la méthode
```

## Accessibilité et thèmes

- Thème sombre par défaut, thème clair en bascule. Une seule variable
  (`--color-veil`) fait basculer toutes les surfaces ; le canvas relit ses
  couleurs au changement de thème.
- `prefers-reduced-motion` : chaque phase garde un état fixe lisible. Trois
  captures le prouvent (`20-`, `21-`, `22-`).
- Le menu mobile est un `<dialog>` natif : focus piégé, Échap et fond inerte
  viennent du navigateur.
- Le contraste texte / surface est mesuré par les tests, dans les deux thèmes,
  en composant réellement les alphas.
