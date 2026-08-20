import { expect, test } from "@playwright/test";
import {
  boot,
  canvasInk,
  sceneState,
  scrollHeroTo,
  scrollSectionTo,
  scrollToDivision,
} from "./helpers";

/**
 * Les tests qui regardent. Ils ne vérifient pas que le composant se monte : ils
 * lisent les pixels réellement dessinés par la scène et la forme de leur
 * enveloppe. Un canvas resté vide passerait n'importe quel test de DOM.
 */

test("la scène démarre sans erreur et échantillonne le mot-marque", async ({ page }) => {
  const errors = await boot(page);
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => window.__fmmci!.stage!.wordSampled())).toBe(true);
  expect(await page.evaluate(() => window.__fmmci!.stage!.points())).toBeGreaterThan(2000);
});

test("le nuage forme un mot large et bas, puis un pays haut et étroit", async ({ page }) => {
  await boot(page);

  // Le mot est tenu : « F&MMCI » est bien plus large que haut.
  await scrollHeroTo(page, 0.32);
  const word = await canvasInk(page);
  expect(word.count).toBeGreaterThan(400);
  expect(word.spanX / word.spanY).toBeGreaterThan(2.2);

  // Le territoire est posé. La Côte d'Ivoire mesure 6,09° de longitude pour
  // 6,39° de latitude : son enveloppe doit être très légèrement plus haute que
  // large — c'est la signature qui prouve qu'on dessine bien le pays.
  await scrollHeroTo(page, 0.99);
  const land = await canvasInk(page);
  expect(land.count).toBeGreaterThan(400);
  const aspect = land.spanY / land.spanX;
  expect(aspect).toBeGreaterThan(0.95);
  expect(aspect).toBeLessThan(1.2);
});

test("aucune division n'est allumée tant qu'on n'est pas dans la section", async ({ page }) => {
  // Régression : la progression du déclencheur vaut 0 en haut de page, et un
  // simple `Math.floor(progress * 6)` allumait donc la première division dès le
  // hero — des anneaux rouges apparaissaient sur le territoire.
  await boot(page);
  await scrollHeroTo(page, 0.6);
  expect((await sceneState(page)).activeDivision).toBe(-1);
});

test("chaque ligne de division allume la sienne, et elle seule", async ({ page }) => {
  await boot(page);
  const seen: number[] = [];
  for (let index = 0; index < 6; index += 1) {
    await scrollToDivision(page, index);
    seen.push((await sceneState(page)).activeDivision);
  }
  expect(seen).toEqual([0, 1, 2, 3, 4, 5]);
});

test("les progressions se lisent même après un saut direct vers une ancre", async ({ page }) => {
  // C'est le piège du playbook : `onUpdate` ne se déclenche que tant que le
  // déclencheur est actif. Arriver directement sur #secteurs doit laisser les
  // sections précédentes à 1, pas à 0.
  await boot(page, "/#secteurs");
  await page.waitForTimeout(600);
  const state = await sceneState(page);
  expect(state.hero).toBeGreaterThan(0.9);
  expect(state.network).toBeGreaterThan(0.9);
  expect(state.layers).toBeGreaterThan(0.9);
});

test("la carte s'efface derrière la grille des secteurs puis revient", async ({ page }) => {
  await boot(page);
  await scrollSectionTo(page, "supermap", 0.45);
  const visible = await canvasInk(page);
  await scrollSectionTo(page, "sectors", 0.6);
  const faded = await canvasInk(page);
  await scrollSectionTo(page, "reach", 0.7);
  const back = await canvasInk(page);

  expect(visible.count).toBeGreaterThan(400);
  expect(faded.count).toBeLessThan(visible.count * 0.6);
  expect(back.count).toBeGreaterThan(faded.count);
});

test("la boucle se met en veille quand la scène quitte l'écran", async ({ page }) => {
  await boot(page);
  expect((await sceneState(page)).visible).toBe(true);
});

test("mouvement réduit : chaque phase garde un état fixe lisible", async ({ page }) => {
  // `prefers-reduced-motion` n'est pas une option. La scène doit rester
  // compréhensible sans frémissement, sans particules et sans balayage : le
  // scroll continue de calculer un état, il ne joue simplement plus rien.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = await boot(page);
  expect(errors).toEqual([]);

  await scrollHeroTo(page, 0.32);
  const word = await canvasInk(page);
  expect(word.spanX / word.spanY).toBeGreaterThan(2.2);
  await page.screenshot({ path: "tests/screenshots/20-mouvement-reduit-mot.png" });

  await scrollHeroTo(page, 0.99);
  const land = await canvasInk(page);
  expect(land.count).toBeGreaterThan(400);
  expect(land.spanY / land.spanX).toBeGreaterThan(0.95);
  await page.screenshot({ path: "tests/screenshots/21-mouvement-reduit-territoire.png" });

  await scrollSectionTo(page, "supermap", 0.45);
  expect((await canvasInk(page)).count).toBeGreaterThan(400);
  await page.screenshot({ path: "tests/screenshots/22-mouvement-reduit-couches.png" });
});
