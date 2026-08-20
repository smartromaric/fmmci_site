# Playbook — sites vitrines animés au scroll

**Version 2.** La v1 était tirée d'Up Maps (une carte MapLibre pilotée au
scroll). Celle-ci intègre F&MMCI (un nuage de points sur canvas, trente-trois
pages, deux langues) et généralise : elle ne suppose plus de carte, et elle
couvre le site entier, pas seulement le hero.

Ce document ne liste pas des outils. Il liste les **décisions d'architecture**
et les **pièges qui coûtent une demi-journée chacun**.

---

## 0. Comment se servir de ce fichier

1. Copiez-le à la racine du nouveau dépôt sous le nom **`AGENTS.md`** (et un
   `CLAUDE.md` d'une ligne : `@AGENTS.md`).
2. Remplacez le §1 par votre projet.
3. Collez le prompt du §2 en premier message.

Tout le reste est à garder tel quel : c'est le contexte qui fait la différence
entre un site correct et un site fini.

---

## 1. Le projet

> *À remplacer.* Quel produit, pour qui, sur quel marché. Quelle est la source
> du contenu (site existant ? document ? rien ?). Ce qui est non négociable.

---

## 2. Le prompt d'amorçage

À coller au premier message, en remplaçant ce qui est entre crochets.

> Je veux refaire **[le site X]** — **[une phrase : ce que c'est, pour qui, dans
> quelle ville ou quel marché]**.
>
> **Commence par la reconnaissance.** Va lire le site existant, relève tout ce
> qui est factuel, et dis-moi ce qui manque. Ne me propose rien avant.
>
> Ensuite, décris-moi **le déroulé de la mise en scène, phase par phase**, avant
> d'écrire la moindre ligne. Le hero doit être une séquence narrative pilotée au
> scroll : le scroll ne fait pas défiler des blocs, il avance dans une
> animation. Je veux valider la mise en scène d'abord.
>
> Contraintes non négociables :
> - **Aucune donnée inventée.** Pas de logos clients, pas de témoignages, pas de
>   chiffres plausibles, pas de coordonnées. Si une section en demande, laisse un
>   marqueur explicite et dis-le-moi.
> - **Les états d'échec sont honnêtes.** Un formulaire non branché doit le dire,
>   pas afficher un faux accusé d'envoi.
> - Écris des tests qui **regardent** le résultat, pas seulement qui compilent.
>   Génère une planche de captures et ouvre-la.
> - Signale-moi tout ce que tu ne peux pas vérifier toi-même.
>
> Stack : Next.js App Router, TypeScript, Tailwind v4, GSAP ScrollTrigger,
> Lenis, Playwright. **[MapLibre si carte réelle / Three.js si volume 3D /
> canvas 2D sinon — voir §5]**.

Le point qui change tout : **demander le déroulé avant le code**. Une mise en
scène validée en trois paragraphes évite deux jours de réglages à l'aveugle.

Le second point : **trois questions à trancher avant de commencer**, et pas une
de plus. Le concept de la scène, le périmètre (une page ? le site entier ?), les
langues. Tout le reste se décide en chemin.

---

## 3. La reconnaissance : ce qu'on fait avant d'ouvrir un éditeur

C'est l'étape que la v1 n'avait pas, et c'est celle qui décide de l'honnêteté du
site. Comptez trente minutes.

### Récolter le contenu réel

Les API de contenu sont souvent fermées et les pages intérieures souvent
cassées. Le HTML brut de l'accueil, lui, répond presque toujours.

```bash
curl -sL --max-time 45 -A "Mozilla/5.0" https://exemple.tld/ -o home.html

# L'arbre du site
grep -oE 'href="[^"]*"' home.html | sed 's/href="//;s/"$//' \
  | grep -viE '\.(css|js|png|jpg|svg|ico|woff)' | sort -u

# La palette réelle
grep -oiE '#[0-9a-f]{6}' home.html | tr 'A-Z' 'a-z' | sort | uniq -c | sort -rn | head

# Les images, et le logo
grep -oE 'src="[^"]*\.(jpg|png|svg|webp)"' home.html | sed 's/.*="//;s/"$//' | sort -u
```

Puis le texte, débarrassé des balises :

```bash
node -e '
const fs=require("fs"); let h=fs.readFileSync("home.html","utf8");
h=h.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ");
h=h.replace(/<\/(p|div|li|h[1-5]|section|tr|br|td)>/gi,"\n").replace(/<[^>]+>/g," ");
console.log(h.split("\n").map(s=>s.replace(/\s+/g," ").trim()).filter(s=>s.length>1).join("\n"));
'
```

**Téléchargez le logo et regardez-le.** Sur F&MMCI c'était un JPEG de 327 px de
large : inutilisable au-delà d'une barre de navigation. Un mot-marque en typo
(bloc de couleur + lettres) est net à toutes les tailles, bascule avec le thème,
et pèse zéro octet.

### Trier en trois piles, et ne jamais les mélanger

| Pile | Définition | Ce qu'on en fait |
| --- | --- | --- |
| **Fait vérifié** | Écrit sur le site, ou vérifiable ailleurs | On l'utilise, tel quel |
| **Fait de domaine** | Vrai du métier, n'engage pas le client (« un transformateur de distribution abaisse la moyenne tension ») | On l'utilise, sans jamais le tourner en référence |
| **Manquant** | Coordonnées, chiffres, références, biographies | On l'affiche comme manquant |

La troisième pile est celle qui fait la valeur du livrable. Un client qui reçoit
la liste précise de ce qu'il doit fournir vous rappelle ; un client qui reçoit du
texte plausible vous fait perdre trois allers-retours à démêler le vrai du faux.

### Les données réelles existent presque toujours

Avant d'inventer une géométrie, une frise, une liste : cherchez la source.

- **geoBoundaries** — frontières administratives de tous les pays.
  `https://www.geoboundaries.org/api/current/gbOpen/{ISO3}/ADM1/` renvoie un JSON
  qui contient `simplifiedGeometryGeoJSON`. **CC BY 4.0 : l'attribution est une
  obligation, pas une politesse.**
- **Natural Earth** — domaine public, mais très grossier (le contour d'un pays y
  fait 40 sommets).
- **OpenStreetMap / Overpass** — ODbL, attribution et partage à l'identique.

Vérifiez la licence **avant** de l'embarquer, et posez la mention dans le pied de
page dans la foulée. On ne la remet jamais après.

---

## 4. La stack, et pourquoi

| Outil | Rôle | Pourquoi celui-là |
| --- | --- | --- |
| Next.js App Router | Rendu statique + routes API | Le prérendu sert le contenu aux moteurs ; les routes API branchent un formulaire sans serveur séparé |
| Tailwind v4 | Style | `@theme` génère des variables CSS : redéfinir un jeton fait basculer tout le site |
| GSAP + ScrollTrigger | Mesure de progression | Le seul qui gère proprement le scrub et les déclencheurs multiples |
| Lenis | Scroll lissé | Se branche sur le ticker GSAP : scrub et rendu tombent sur la même frame |
| Canvas 2D | La scène | Aucune dépendance, aucun worker, déterministe, testable au pixel |
| Playwright | Tests | Le seul qui permet de **piloter le scroll et regarder le rendu** |

Lenis se branche **dans** le ticker GSAP, jamais en parallèle :

```ts
const lenis = new Lenis({ lerp: 0.085 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

Sous `prefers-reduced-motion`, **on ne monte pas Lenis du tout**. Le scroll natif
suffit, et la scène garde tous ses états.

---

## 5. Choisir l'objet unique

Tout le playbook tient sur une idée : **un seul objet, plusieurs états**. Ne
créez pas trois visuels pour trois moments ; créez un objet et déplacez-le. C'est
ce qui donne l'impression d'un plan-séquence, et ça coûte moins cher que trois
composants.

Reste à choisir l'objet. Trois archétypes, par ordre de rapport qualité/risque :

### Le nuage de points sur canvas 2D — le défaut

Quelques milliers de points, chacun avec plusieurs jeux de positions cibles. Le
scroll interpole entre les jeux.

- **Coût** : une centaine de lignes, aucune dépendance.
- **Risque** : nul. Pas de worker, pas de WebGL, pas de contexte perdu.
- **Rendement** : très élevé. Un nuage qui se range en mot-marque puis en carte
  produit deux moments mémorables pour le prix d'un.
- **Testable** : on compte les pixels dessinés et on mesure leur enveloppe.

C'est le choix par défaut. Ne prenez autre chose que si vous avez une raison.

### La carte réelle (MapLibre)

À prendre **seulement** si l'utilisateur doit pouvoir explorer une vraie carte —
zoomer, se déplacer, lire des rues. Sinon le nuage de points fait la même
impression sans les pièges (voir §10 : `.maplibregl-map`, le worker, la CSS hors
layer).

### Le volume 3D (Three.js)

À prendre seulement pour un produit qui **est** un objet. Le morphing entre
formes reconnaissables est difficile : raté, il se lit comme une patate.

### La règle qui prime sur les trois

Le nuage doit avoir un **rapport de formes signifiant**. Le mot-marque est large
et bas ; un pays est presque carré ; un produit est vertical. C'est ce contraste
qui rend le passage d'un état à l'autre lisible — et c'est aussi ce qu'on assure
dans les tests.

---

## 6. L'architecture de la scène

### Un seul écrivain

Un objet animé n'a qu'un seul écrivain : **une unique boucle de rendu**. Toutes
les sections ne font que **déposer leur progression** dans un état partagé. Deux
animations ne peuvent donc jamais se disputer le même objet.

```ts
// lib/scroll-state.ts — l'état partagé, sans framework
export const scrollState = { hero: 0, network: 0, layers: 0, active: -1 };
```

### Lire la progression, ne pas l'écouter

**`ScrollTrigger.onUpdate` ne se déclenche que tant que le déclencheur est
actif.** Sauter directement à une ancre laisse donc les progressions figées, et
l'objet reste dans son état d'initialisation. Publiez les déclencheurs et lisez
`.progress` dans la boucle, à chaque frame :

```ts
export const triggers: Record<string, { progress: number } | null> = {};

export function pullTriggers() {
  for (const key of Object.keys(triggers)) {
    const trigger = triggers[key];
    if (trigger) scrollState[key] = trigger.progress;
  }
}
```

Écrivez le test qui arrive directement sur `/#derniere-section` et vérifie que
toutes les progressions précédentes valent 1. C'est le seul moyen de le savoir.

### La chaîne de fondus de caméra

Le patron le plus rentable du projet. `ScrollTrigger.progress` vaut **0 avant sa
section et reste à 1 après**. Une caméra construite comme une chaîne de fondus
dans l'ordre des sections est donc continue, et se recale toute seule après un
saut d'ancre — sans jamais avoir à savoir « où on en est ».

```ts
let camera = heroCamera;
camera = blend(camera, { scale: 0.85 },                    state.network);
camera = blend(camera, { cx: 0.68, scale: 0.78 },          state.divisions);
camera = blend(camera, { cy: 0.46, squash: 0.66 },         state.layers);
camera = blend(camera, { cx: 0.5, scale: 0.3 },            state.reach);

const blend = (from: Camera, to: Partial<Camera>, t: number) =>
  t <= 0 ? from : mapValues(from, (v, k) => lerp(v, to[k] ?? v, easeInOut(t)));
```

Le même patron sert à tous les scalaires : opacité de la scène, écartement des
plans, intensité d'un effet.

### Interpoler en espace écran, pas en espace monde

Piège d'architecture, pas de code. Les jeux de positions cibles vivent dans des
repères différents — le mot-marque est en fraction de sa propre largeur, la carte
en degrés projetés, la dispersion initiale en fraction d'écran. **Convertissez
chaque jeu en pixels d'écran, puis interpolez.** L'inverse (interpoler d'abord)
produit des trajectoires qui traversent l'écran de travers.

```ts
const drift = screenFromUnit(res.drift, i);
const word  = screenFromWord(res.word, i);
const land  = screenFromWorld(res.cloud, i);

let x = lerp(drift.x, word.x, tWord);
x = lerp(x, land.x, tLand);   // le mot est déjà formé quand la migration commence
```

Le découpage en phases nommées, dans un seul fichier :

```ts
export const HERO_PHASES = {
  drift: [0.00, 0.08],
  word:  [0.08, 0.26],   // les points se rassemblent
  hold:  [0.26, 0.40],   // le mot tient, on le lit
  land:  [0.40, 0.72],   // migration
} as const;
```

Régler l'animation devient une édition de deux nombres, pas une chasse dans le
code. **Prévoyez toujours une phase « tenue ».** Un état qui ne fait que passer
n'est jamais lu : sur F&MMCI, le mot-marque est illisible à 50 % de sa formation
et magnifique à 100 %.

### Les effets binaires se lissent dans le temps

Quand un élément de l'interface allume un effet (survol, section active), la
cible est binaire mais l'affichage ne doit pas l'être :

```ts
for (let i = 0; i < COUNT; i += 1) {
  const target = state.active === i ? 1 : 0;
  motifs[i] += (target - motifs[i]) * 0.075;   // 1 si mouvement réduit
}
```

Sans ça, chaque changement est un clignotement. Avec, c'est un fondu — et ça
coûte une ligne.

### Un générateur pseudo-aléatoire déterministe

La scène doit être identique d'un chargement à l'autre, sinon la planche de
captures ne compare rien et les tests deviennent instables.

```ts
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
```

`Math.random()` dans une scène est un bug, pas un choix.

### Ce qui se construit une fois

Échantillonnage, maillage, plus proches voisins : à l'initialisation, jamais dans
la boucle. Reconstruisez uniquement au passage mobile ↔ bureau, pas à chaque
redimensionnement.

---

## 7. Le contenu, les langues, les manques

### Indexer par identifiant, jamais par tableau

C'est **la** décision qui rend la traduction oubliée impossible à compiler.

```ts
// lib/routes.ts — l'arbre du site, sans un mot de langue
export const DIVISION_SLUGS = ["technologie", "equipement", "motors"] as const;
export type DivisionSlug = (typeof DIVISION_SLUGS)[number];

// lib/content/fr.ts — la référence
const divisions: Record<DivisionSlug, Division> = { … };
export const fr = { divisions, … };
export type Content = typeof fr;

// lib/content/en.ts
export const en: Content = { … };   // une clé manquante = erreur de compilation
```

Avec un tableau, `en` peut en avoir douze là où `fr` en a treize : TypeScript ne
dit rien. Avec un `Record` indexé sur des identifiants figés, il refuse.

N'utilisez **pas** `as const` sur l'objet de contenu : les types littéraux
obligeraient l'anglais à répéter le texte français mot pour mot.

### Les manques sont un champ de contenu

```ts
export type Article = {
  kicker: string; title: string; lede: string;
  blocks: readonly Block[];
  /** Ce que seul le client peut fournir. Affiché tel quel. */
  gaps?: readonly string[];
};
```

Un composant `<GapPanel items={article.gaps} />` les affiche en bloc de chantier
— bordure pointillée, couleur d'accent, mention « à retirer avant mise en
ligne ». **Le bloc disparaît de lui-même quand le champ est vidé.** Aucun
nettoyage à faire, aucun oubli possible.

Formulez chaque manque comme une **question précise**, pas comme une étiquette :
« Périmètre réel : négoce, exploitation, ingénierie ou production ? » vaut mille
fois « Description à compléter ».

### La bascule de langue

Côté client, sans changement d'URL, quand la page est une expérience continue :
des routes par langue rechargeraient tout et remettraient l'animation au début.
**Le prix à connaître et à annoncer : seule la langue prérendue est indexée.**

### Les états d'échec sont honnêtes

```ts
const webhook = process.env.CONTACT_WEBHOOK_URL;
if (!webhook) return Response.json({ code: "not_configured" }, { status: 503 });
```

Côté interface, un état `not_configured` distinct de `error` et de `sent`, qui
dit ce qui se passe et renvoie vers un canal vérifiable. Un message perdu en
silence coûte plus cher au client qu'un formulaire qui admet ne pas être prêt.

---

## 8. Le thème

### Un jeton pour les voiles

Un thème clair ne s'ajoute pas à la fin en repeignant cent classes. Définissez
dès le départ un jeton pour **la couleur des voiles et des filets** :

```css
@theme { --color-veil: #ffffff; }                      /* fond sombre */
:root[data-theme="light"] { --color-veil: #0a0b0e; }   /* fond clair */
```

Puis n'écrivez plus jamais `bg-white/10` : écrivez `bg-veil/10`. Redéfinir cette
seule variable fait basculer la page entière.

### La scène lit ses couleurs dans le CSS

Un canvas n'a pas de variables CSS. Exposez-les en **composantes RVB séparées**,
pour que le canvas compose lui-même l'alpha :

```css
:root                     { --scene-point: 236 238 242; }
:root[data-theme="light"] { --scene-point:  22  24  30; }
```

```ts
const rgba = ([r,g,b]: Rgb, a: number) => `rgba(${r},${g},${b},${a})`;

new MutationObserver(() => { palette = readPalette(); })
  .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
```

Sans cette relecture, le nuage reste blanc sur fond blanc. Écrivez le test qui
compare la palette dans les deux thèmes.

### Poser le thème avant l'hydratation

Script inline dans `<head>`, `suppressHydrationWarning` sur `<html>`. Sans ça, un
visiteur en thème clair voit la page apparaître en noir.

### Lire la préférence : store externe, pas `useState` + `useEffect`

Le réflexe (`useState` puis un effet qui lit `localStorage`) déclenche un rendu en
cascade, et le linter React le refuse à juste titre. Le patron correct :

```ts
// getSnapshot doit renvoyer la MÊME référence tant que rien n'a changé
let cache: Theme | null = null;
export const getTheme = () => (cache ??= readStorage() ?? DEFAULT);
export const getServerTheme = () => DEFAULT;   // pas de décalage d'hydratation

const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
```

React rend l'instantané serveur au premier passage puis bascule sur celui du
client : ni décalage d'hydratation, ni cascade.

---

## 9. La méthode : des tests qui regardent

C'est le point qui sépare un site correct d'un site fini. **Sans navigateur, on
code à l'aveugle.** Sur les deux projets, tous les défauts sérieux ont été
trouvés par les tests, aucun par relecture.

### La planche de captures

Un test qui ne vérifie rien, mais produit une image par moment clé :

```ts
for (const frame of FRAMES) {
  await scrollHeroTo(page, frame.progress);
  await page.screenshot({ path: `tests/screenshots/${frame.name}.png` });
}
```

On modifie deux nombres, on relance, **on ouvre les images**. Trois passes
obligatoires : thème sombre, thème clair, téléphone. Et une quatrième sous
`page.emulateMedia({ reducedMotion: "reduce" })`.

### Compter les pixels que la scène dessine

Un canvas resté vide passe n'importe quel test de DOM. Le seul contrôle qui vaut
lit l'image :

```ts
export async function canvasInk(page: Page) {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("#stage canvas")!;
    const { data, width, height } = canvas.getContext("2d")!
      .getImageData(0, 0, canvas.width, canvas.height);
    let count = 0, minX = width, maxX = 0, minY = height, maxY = 0;
    for (let y = 0; y < height; y += 2) for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] < 24) continue;
      count += 1;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    // EN PIXELS. Normaliser x par la largeur et y par la hauteur
    // comparerait deux échelles différentes : rapport de formes faux.
    return { count, spanX: maxX - minX, spanY: maxY - minY };
  });
}
```

On peut alors assurer la **forme** de ce qui est dessiné :

```ts
expect(word.spanX / word.spanY).toBeGreaterThan(2.2);   // un mot est large et bas
expect(land.spanY / land.spanX).toBeGreaterThan(0.95);  // ce pays est presque carré
expect(land.spanY / land.spanX).toBeLessThan(1.2);
```

### Mesurer le contraste pour de vrai

`getComputedStyle` renvoie `oklab(0.13 -0.0001 -0.007 / 0.72)` dès qu'une couleur
passe par `color-mix()` : impossible d'en lire les composantes à la main. Faites
résoudre par un canvas, puis composez les alphas jusqu'au fond de page.

```ts
const resolve = (css: string) => {
  ctx.fillStyle = "#000";     // valeur invalide = fillStyle inchangé : on force un repère
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  return [...ctx.getImageData(0, 0, 1, 1).data];  // [r, g, b, a]
};
```

Remontez la chaîne des parents, empilez les surfaces peintes, composez, puis
calculez la luminance. C'est le seul garde-fou contre le sombre-sur-sombre.

### Exposer l'état pour pouvoir l'assurer

```ts
export function expose(key: string, value: unknown) { … }  // → window.__site
```

Ni secret, ni coûteux : ce sont les mêmes objets que ceux déjà dans le bundle.
Les tests peuvent alors vérifier la **réalité** : progression de chaque section,
élément actif, palette courante, nombre de points.

### Attendre la scène, pas le DOM

```ts
await page.waitForFunction(() => window.__site?.stage?.wordSampled());
```

Un `waitForLoadState` ne dit rien de l'état d'un canvas.

### Reproduire avant de corriger

Quand un défaut est signalé, écrivez d'abord le test qui le rejoue **dans les
deux thèmes**. Deux fois sur Up Maps, une fois sur F&MMCI, la reproduction a
montré que la cause n'était pas celle qu'on supposait. Ne devinez jamais :
mesurez.

---

## 10. Les pièges qui coûtent une demi-journée

### Outillage

**`next build` empoisonne le cache du serveur de développement.** Turbopack
partage `.next`. Après un build, le serveur de dev se met à pendre indéfiniment
sur une route — dix minutes, sans une ligne d'erreur dans le journal. Le symptôme
ressemble à une lenteur de compilation. Ce n'en est pas une.
→ `rm -rf .next && npm test`.

**Les heredocs cassent sur les gros fichiers.** Passé quelques centaines de
lignes de code mêlé de texte accentué, `cat > f <<'EOF'` échoue sur un guillemet
non apparié. Utilisez l'outil d'écriture de fichiers, pas le shell.

### Mise en page

**`position: sticky` crée un contexte d'empilement.** Un enfant en `z-30` d'un
conteneur `sticky` ne passera jamais au-dessus d'un élément `fixed` en `z-20`.
C'est le conteneur qu'il faut monter, en le laissant `pointer-events: none`.

**GSAP `pin` et CSS `sticky` se disputent le même travail.** Le `pin` insère un
conteneur d'espacement dans le flux et provoque des sauts de mise en page au
rafraîchissement. **Préférez `position: sticky` pour l'épinglage** et n'utilisez
ScrollTrigger que pour mesurer.

**Le fond entre les cases d'une grille se voit dans les cases vides.** Le patron
`gap-px` + fond sur le conteneur est élégant jusqu'au jour où treize éléments
tombent sur trois colonnes : les deux cases manquantes se lisent comme des tuiles
absentes. Portez les filets sur les cases (`border-b border-r`), pas sur la
gouttière.

**Le reset de Tailwind casse le centrage d'un `<dialog>`.** Le navigateur centre
un dialogue modal avec `margin: auto` ; le reset remet `margin: 0` partout et la
fenêtre se colle en haut à gauche.
→ `dialog.centered { margin: auto; }`

**La CSS d'une librairie bat vos utilitaires.** Tailwind v4 met les siens dans
`@layer utilities` : **toute CSS hors layer les bat**, quelle que soit la
spécificité. MapLibre pose `.maplibregl-map` (`position: relative`) sur le
conteneur, le `absolute inset-0` est ignoré, la hauteur tombe à zéro, et la carte
se charge **sans jamais rien afficher**. Le remède est une classe hors layer,
déclarée après la feuille de la librairie :

```css
.stage-fill { position: absolute; inset: 0; width: 100%; height: 100%; }
```

Ce piège s'est représenté à l'identique deux mois plus tard. Écrivez la règle
**et la consigne**.

### Animation

**`Math.floor(progress * n)` allume le premier élément dès le haut de la page.**
La progression d'un déclencheur vaut 0 avant sa section : une simple règle de
trois désigne donc l'élément 0 partout ailleurs sur le site. Sur F&MMCI, des
anneaux rouges s'affichaient sur le territoire pendant tout le hero.
→ Un déclencheur **par ligne** (`start: "top 62%"`), plus un déclencheur de garde
qui remet l'index à `-1` sur `onLeave` et `onLeaveBack`. Bonus : la ligne
s'allume au moment où elle traverse le regard, pas trois cents pixels plus tôt.

**Ce qui s'écarte doit se recoller.** Un effet piloté par une progression reste à
son maximum jusqu'à la fin de la page, puisque la progression reste à 1. Sur
F&MMCI, le territoire finissait en quatre morceaux et le retrait final
ressemblait à des débris.
→ `effet = progressionA * (1 - progressionB)` : la section suivante referme ce
que la précédente a ouvert.

**Une animation continue écrase les gestes.** Une rotation lente qui réécrit la
caméra à chaque frame annule aussi bien un glissement qu'un vol de caméra — le
tout **sans erreur**, l'objet paraît simplement mort. Coupez l'animation dès
`mousedown`, pas sur `dragstart` : à ce moment-là le geste a déjà commencé.

**Des arêtes entre objets qui s'écartent deviennent des fils dans le vide.** Si
un maillage relie des points appartenant à des plans différents, il faut le
faire disparaître quand les plans se séparent.

### Rendu

**La police n'est pas chargée quand vous échantillonnez du texte.** Rastériser un
mot avant que sa police soit disponible le dessine dans la police de repli, sans
la moindre erreur — le nuage prend simplement la mauvaise forme.

```ts
await document.fonts.load(font, texte);   // `document.fonts.ready` seul ne suffit pas :
await document.fonts.ready;               // il se résout aussi si rien n'a été demandé
```

Et exposez `wordSampled()` pour que les tests puissent l'attendre.

**Une surface figée sous un texte qui bascule.** Un fond écrit en dur
(`bg-[#0a0f17]`) sous un texte qui suit le thème donne du sombre sur sombre. Tout
ce qui porte du texte doit basculer avec lui.

**Le texte sur canvas ne connaît pas vos variables CSS.** `ctx.font` veut une
famille réelle. `next/font` génère un nom haché, exposé dans la variable CSS :
lisez-la (`getPropertyValue("--font-mono")`) au lieu de coder la famille en dur.

**Ni `styledata` ni `idle` ne disent qu'un style de carte est prêt.** Sondez,
avec une borne :

```ts
export function whenReady(check: () => boolean, run: () => void, max = 100) {
  let n = 0;
  const tick = () => (check() ? run() : ++n <= max && setTimeout(tick, 100));
  tick();
}
```

**Le worker d'une librairie sous Turbopack.** MapLibre 6 déduit l'URL de son
worker de `import.meta.url` ; après passage dans un bundler ce n'est plus une URL
`http(s)` et `new Worker("")` échoue **en silence**. Servez le worker depuis
`public/` via un script `prebuild`. Leçon générale : **quand une librairie se
charge sans erreur mais ne fait rien, suspectez son worker.**

### Interaction

**`pointer: fine` exclut la moitié des visiteurs.** Séparez deux notions : *la
zone est active* (vrai partout, autorise les boutons) et *les gestes directs sont
permis* (réservé au pointeur fin). Sur tactile, un glissement doit rester un
défilement de page. Ne piégez jamais l'utilisateur dans un objet manipulable.

### Tests

**Une transition CSS fausse une mesure.** Les surfaces ont 0,4 s de transition :
mesurer six frames après un changement de thème, c'est mesurer une couleur
intermédiaire qui n'existe sur aucun écran au repos. Attendez la fin de la
transition avant de mesurer.

---

## 11. Les barres de qualité

Non négociables, à vérifier avant de livrer.

**Accessibilité.** Une fenêtre modale se fait avec `<dialog>` natif : focus
piégé, Échap et fond inerte viennent du navigateur — et un test peut l'assurer
avec `element.matches(":modal")`. Un `<footer>` imbriqué dans `<main>` ne porte
pas le rôle `contentinfo`. Les liens qui n'en sont pas doivent être des
`<button>`. Un seul `<h1>` par page, et il dit quelque chose.

**Mouvement réduit.** `prefers-reduced-motion` n'est pas une option : prévoyez un
état statique lisible pour chaque phase, et prouvez-le par trois captures.

**Performance.** Créez les objets lourds à l'entrée dans l'écran
(`IntersectionObserver`) et **coupez leur animation quand ils en sortent**. Une
sphère qui tourne hors écran coûte le même GPU qu'à l'écran. Plafonnez le
`devicePixelRatio` à 2.

**Typographie française.** Espaces fines insécables dans les guillemets
(`« … »`), sinon le chevron fermant tombe seul en début de ligne. Relisez les
accords.

**Attribution.** Un fond cartographique ou un jeu de données libre impose une
mention. Vérifiez les conditions pour un usage commercial avant la mise en ligne.

**Un test qui interdit d'inventer.** Grossier mais efficace :

```ts
const forbidden = [/\+\s?\d+\s+(clients|projets|références)/i, /\d+\s+ans d'expérience/i];
```

---

## 12. Ce qu'il ne faut pas tenter

**Dessiner un humain en SVG.** Trois tentatives de main sur Up Maps, trois échecs
— blobs, cuillère, patate. Remplacez le signifiant : une **onde de tap** sur
l'élément sélectionné dit « quelqu'un a touché l'écran » sans rien dessiner
d'anatomique. Les formes géométriques et abstraites, elles, marchent très bien.

**Générer la vidéo par IA sans préparation.** Les mains et les écrans sont ce que
les modèles ratent le plus. Si vidéo il y a : plan fixe, écran vert, interface
incrustée en post — jamais générée. Et pour un scroll, exportez une **séquence
d'images**, pas un MP4 : le rembobinage image par image saccade sur Safari.

**Inventer du contenu.** Logos clients, témoignages, chiffres « plausibles »,
coordonnées : jamais. Une section sans contenu réel se signale, ou ne se fait
pas.

**Multiplier les pages vides.** Un site de trente pages dont vingt-cinq disent
« à compléter » ne vaut pas mieux qu'un site de huit pages honnêtes. Si le client
veut l'arborescence complète, donnez-la — mais dites-lui combien de pages
attendent son contenu, et lesquelles.

---

## 13. La structure de départ

Celle qui a fait ses preuves sur deux projets :

```
app/
  layout.tsx           polices, script de thème, fournisseurs, nav, pied de page
  page.tsx             l'expérience : la scène + les sections
  [famille]/[slug]/    les pages intérieures, prérendues depuis lib/routes.ts
  api/contact/route.ts état d'échec honnête
components/
  <Objet>Stage.tsx     l'objet unique, en fixed, l'unique boucle de rendu
  hero/Hero.tsx        le hero épinglé (sticky), sa chronologie de voiles
  sections/            les sections, qui ne font que publier leur progression
  site/                Nav, Footer, Providers, PageShell, GapPanel, ContactForm
lib/
  config.ts            phases, caméra, réglages — rien de la langue
  routes.ts            l'arbre du site en identifiants — rien de la langue
  content/             fr.ts (référence), en.ts, types.ts
  scroll-state.ts      l'état partagé + les déclencheurs publiés
  prefs.ts             thème et langue, en store externe
  math.ts              clamp, lerp, phase, easeInOut, seeded
  debug.ts             expose() → window.__site
  <domaine>-*.ts       helpers du domaine
scripts/               génération des données lourdes → un module TS commité
data/                  les sources brutes, pour provenance
tests/
  helpers.ts           boot, scroll par progression, canvasInk, contrastOf
  screenshots.spec.ts  la planche de contrôle
  scene.spec.ts        ce que la scène dessine vraiment
  pages.spec.ts        toutes les routes, un h1, zéro erreur console
docs/playbook.md       ce document
```

**Les données lourdes se génèrent une fois et se commitent.** Un script
`scripts/prepare-*.mjs` qui écrit un module TypeScript compact bat un `prebuild`
qu'on oublie et un `fetch` au chargement qu'on subit. Marquez le fichier
« GÉNÉRÉ — ne pas éditer », et rappelez la commande de régénération dedans.

---

## 14. La séquence de travail

L'ordre qui a marché, du premier message à la livraison.

1. **Reconnaissance** (§3). Récolter, trier en trois piles, relever la palette et
   le logo.
2. **Proposer la mise en scène**, phase par phase, en tableau. Poser au plus
   trois questions : concept, périmètre, langues. Attendre la réponse.
3. **Échafauder** et aligner la stack sur un projet de référence s'il en existe
   un — c'est le chemin le plus court vers la qualité.
4. **Les données** : trouver la source réelle, la simplifier, la commiter,
   **regarder le résultat** (un rendu ASCII en trente lignes suffit à vérifier
   qu'une géométrie est la bonne).
5. **Les fondations** : `config`, `routes`, `math`, `scroll-state`, `debug`.
6. **Le contenu**, français d'abord, anglais ensuite. `npx tsc --noEmit` valide
   l'alignement des deux langues — c'est immédiat et ça ne ment pas.
7. **Le système visuel** : jetons, thème clair, surfaces.
8. **La scène**, puis le hero, puis les sections.
9. **Les pages intérieures** via un gabarit unique piloté par `routes.ts`.
10. **La première planche de captures. Ouvrir les images.** C'est ici que se
    trouvent les vrais défauts — pas avant.
11. **Les tests d'assertion.** Ils trouveront des défauts dans le site *et* dans
    les tests.
12. **`npm run build`**, puis `rm -rf .next` avant de relancer la suite (§10).
13. **Écrire l'`AGENTS.md` et le `README`** : ce qui est vrai, ce qui manque,
    comment brancher le formulaire, quelle licence pour les données.

Entre l'étape 10 et l'étape 11, comptez deux à trois allers-retours. C'est
normal, c'est là que le site devient bon, et aucune relecture ne les remplace.
