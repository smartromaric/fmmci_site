import { test } from "@playwright/test";
import { boot, scrollHeroTo, scrollSectionTo, setTheme, settle } from "./helpers";

/**
 * La planche de contrôle. Ce test n'assure rien : il produit une image par
 * moment clé. C'est l'outil de réglage — on modifie deux nombres dans
 * `lib/config.ts`, on relance, **on ouvre les images**.
 *
 *   npm run test:shots
 *   puis tests/screenshots/
 */

const HERO_FRAMES = [
  { name: "01-hero-derive", progress: 0.02 },
  { name: "02-hero-mot-forme", progress: 0.17 },
  { name: "03-hero-mot-tenu", progress: 0.32 },
  { name: "04-hero-migration", progress: 0.55 },
  { name: "05-hero-territoire", progress: 0.8 },
  { name: "06-hero-districts", progress: 0.99 },
];

const SECTION_FRAMES = [
  { name: "07-groupe", testId: "manifesto", progress: 0.45 },
  { name: "08-divisions-1", testId: "divisions", progress: 0.14 },
  { name: "09-divisions-3", testId: "divisions", progress: 0.44 },
  { name: "10-divisions-5", testId: "divisions", progress: 0.74 },
  { name: "11-supermap-couches", testId: "supermap", progress: 0.42 },
  { name: "12-sentinel", testId: "sentinel", progress: 0.4 },
  { name: "13-secteurs", testId: "sectors", progress: 0.55 },
  { name: "14-evenements", testId: "events", progress: 0.5 },
  { name: "15-retrait", testId: "reach", progress: 0.55 },
];

test("planche de captures — thème sombre", async ({ page }) => {
  await boot(page);
  for (const frame of HERO_FRAMES) {
    await scrollHeroTo(page, frame.progress);
    await page.screenshot({ path: `tests/screenshots/${frame.name}.png` });
  }
  for (const frame of SECTION_FRAMES) {
    await scrollSectionTo(page, frame.testId, frame.progress);
    await page.screenshot({ path: `tests/screenshots/${frame.name}.png` });
  }
});

test("planche de captures — thème clair", async ({ page }) => {
  await boot(page);
  await setTheme(page, "light");
  for (const frame of [HERO_FRAMES[1], HERO_FRAMES[5]]) {
    await scrollHeroTo(page, frame.progress);
    await page.screenshot({ path: `tests/screenshots/clair-${frame.name}.png` });
  }
  for (const frame of [SECTION_FRAMES[1], SECTION_FRAMES[4], SECTION_FRAMES[6]]) {
    await scrollSectionTo(page, frame.testId, frame.progress);
    await page.screenshot({ path: `tests/screenshots/clair-${frame.name}.png` });
  }
});

test("planche de captures — téléphone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await boot(page);
  for (const frame of [HERO_FRAMES[1], HERO_FRAMES[5]]) {
    await scrollHeroTo(page, frame.progress);
    await page.screenshot({ path: `tests/screenshots/mobile-${frame.name}.png` });
  }
  for (const frame of [SECTION_FRAMES[1], SECTION_FRAMES[4], SECTION_FRAMES[6]]) {
    await scrollSectionTo(page, frame.testId, frame.progress);
    await page.screenshot({ path: `tests/screenshots/mobile-${frame.name}.png` });
  }
});

test("planche de captures — pages intérieures", async ({ page }) => {
  const routes: [string, string][] = [
    ["/divisions/supermap-ci", "16-page-division"],
    ["/secteurs/energies", "17-page-secteur"],
    ["/groupe/vision", "18-page-a-fournir"],
    ["/contact", "19-page-contact"],
  ];
  for (const [path, name] of routes) {
    await page.goto(path);
    await settle(page, 12);
    await page.screenshot({ path: `tests/screenshots/${name}.png`, fullPage: false });
  }
});
