<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Le projet

Refonte du site vitrine de **F&MMCI** (Fournisseur & Multiservices Maroc Côte
d'Ivoire), groupe ivoirien qui fournit des produits de technologie, d'ingénierie
et de science à l'État et à l'industrie. Six divisions, treize secteurs
professionnels, un partenariat exclusif Supergeo / SuperMap pour la Côte d'Ivoire
et l'Afrique de l'Ouest.

Le site existant est `https://fmmci.net` (WordPress + Elementor). **Ses pages
intérieures répondent toutes « This Page Does Not Exist »**, page contact
comprise : seule la page d'accueil est exploitable. Tout le contenu de cette
refonte en vient, ou est signalé comme manquant.

La méthode complète est dans [`docs/playbook.md`](docs/playbook.md). Ce qui suit
n'en est que la déclinaison pour ce projet.

## La scène

Un seul objet vit derrière toute la page : un nuage d'environ 3 400 points sur
un canvas plein écran ([`components/TerritoryStage.tsx`](components/TerritoryStage.tsx)).
Le scroll ne fait pas défiler des blocs, il change l'état de ce nuage :

| Phase | État du nuage | Ce que ça raconte |
| --- | --- | --- |
| Amorce | dérive en anneau | — |
| Mot | les points composent « F&MMCI » | le mot-marque n'est pas une image |
| Territoire | migration vers la Côte d'Ivoire | l'échelle du groupe |
| Maillage | arêtes entre sommets voisins | F&MMCI Équipement |
| Flux | particules le long des axes | F&MMCI Motors |
| Couches | 14 districts réels, 4 plans obliques | SuperMap CI |
| Élévation | colonnes sur les villes | Immobilier & BTP |
| Retrait | recollage, arcs vers l'Afrique et l'Asie | les partenariats |

Règles tenues, dans l'ordre d'importance :

1. **Un seul écrivain.** Seule la boucle de `TerritoryStage` dessine. Les
   sections déposent leur progression dans [`lib/scroll-state.ts`](lib/scroll-state.ts),
   rien d'autre.
2. **Lire la progression, ne pas l'écouter.** `ScrollTrigger.onUpdate` ne se
   déclenche que tant que le déclencheur est actif : arriver directement sur
   `/#secteurs` laisserait les progressions figées. Les déclencheurs sont publiés
   dans `triggers`, la boucle lit `.progress` à chaque frame.
3. **Régler l'animation = éditer deux nombres** dans [`lib/config.ts`](lib/config.ts).
   Aucune constante de mise en scène ailleurs.
4. **Un jeton pour le thème.** On n'écrit jamais `bg-white/10`, on écrit
   `bg-veil/10`. Les couleurs du canvas sont des variables CSS relues au
   changement de thème.

## Le contenu

- [`lib/content/fr.ts`](lib/content/fr.ts) fait référence ; `en.ts` est annoté
  `Content` et TypeScript refuse toute clé manquante. Les contenus sont indexés
  par identifiant (`Record<DivisionSlug, …>`) et non listés dans un tableau :
  c'est ce qui rend l'oubli d'une traduction impossible à compiler.
- [`lib/routes.ts`](lib/routes.ts) porte l'arbre du site, sans un mot de langue.
- **Rien n'est inventé.** Pas de logo client, pas de témoignage, pas de chiffre
  plausible. Ce qui manque est listé dans le champ `gaps` de la page et affiché
  par [`components/site/GapPanel.tsx`](components/site/GapPanel.tsx). Le bloc
  disparaît de lui-même quand le champ est vidé.
- Les états d'échec sont honnêtes : sans `CONTACT_WEBHOOK_URL`, la route de
  contact répond 503 `not_configured` et le formulaire **le dit**.

## Les données géographiques

Les 14 districts viennent de geoBoundaries (gbOpen CIV ADM1, World Bank Group /
OCHA Côte d'Ivoire), **licence CC BY 4.0** — l'attribution en pied de page est
une obligation, pas une politesse.

`lib/territory-data.ts` est **généré**. Pour le régénérer :

```bash
node scripts/prepare-territory.mjs
```

## Les commandes

```bash
npm run dev        # http://localhost:3210
npm run build
npm run typecheck
npm run test       # toute la suite
npm run test:shots # la planche de captures, puis ON OUVRE LES IMAGES
```

## Le piège qui coûte une demi-journée

**Ne jamais lancer les tests juste après un `npm run build`.** Turbopack partage
le dossier `.next` entre la construction et le serveur de développement : après
un build, le serveur de dev se met à pendre indéfiniment sur une route — dix
minutes sur `/secteurs/secteur-public`, sans la moindre erreur dans le journal.
Le symptôme ressemble à une lenteur de compilation, ce n'en est pas une.

```bash
rm -rf .next && npm test
```

## La méthode

Les tests **regardent**. `tests/helpers.ts` lit les pixels réellement dessinés
par le canvas (`canvasInk`), mesure le contraste réel texte / surface en
composant les alphas (`contrastOf`), et lit l'état de la scène exposé sur
`window.__fmmci`. Un canvas resté vide passerait n'importe quel test de DOM.

Quand un défaut est signalé : écrire d'abord le test qui le rejoue, dans les deux
thèmes. Ne jamais deviner — mesurer.
