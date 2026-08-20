import { expect, test } from "@playwright/test";
import { boot, contrastOf, scrollHeroTo, setTheme, settle } from "./helpers";
import { en } from "../lib/content/en";
import { fr } from "../lib/content/fr";

/**
 * Une surface figée sous un texte qui bascule donne du sombre sur sombre. Le
 * seul garde-fou fiable est une mesure d'écart de luminance, dans les deux
 * thèmes — pas une relecture des classes.
 */
for (const theme of ["dark", "light"] as const) {
  test(`le texte reste lisible sur sa surface — thème ${theme}`, async ({ page }) => {
    await boot(page, "/divisions/equipement");
    await setTheme(page, theme);

    expect((await contrastOf(page, "h1")).ratio).toBeGreaterThan(7);
    expect((await contrastOf(page, ".panel li")).ratio).toBeGreaterThan(4.5);
    expect((await contrastOf(page, "[data-testid='gap-panel'] li")).ratio).toBeGreaterThan(4.5);
    // Le rouge de marque porte du texte blanc : c'est le pire cas du site.
    expect((await contrastOf(page, "aside a[href='/contact']")).ratio).toBeGreaterThan(4.5);
  });
}

test("les couleurs de la scène basculent avec le thème", async ({ page }) => {
  // Régression : les couleurs du canvas sont des variables CSS. Sans relecture
  // au changement de thème, le nuage resterait blanc sur fond blanc.
  await boot(page);
  await scrollHeroTo(page, 0.95);
  const dark = await page.evaluate(() => window.__fmmci!.stage!.palette().point);
  await setTheme(page, "light");
  await settle(page, 8);
  const light = await page.evaluate(() => window.__fmmci!.stage!.palette().point);
  expect(dark).not.toEqual(light);
  // Sur fond clair, les points doivent être sombres.
  expect(light[0]).toBeLessThan(120);
  expect(dark[0]).toBeGreaterThan(150);
});

test("la bascule FR/EN change le texte sans changer d'URL", async ({ page }) => {
  await page.goto("/divisions/motors");
  await expect(page.locator("h1")).toHaveText(fr.divisions.motors.title);
  const before = page.url();

  await page.getByRole("button", { name: fr.ui.locale }).click();
  await expect(page.getByText(en.divisions.motors.lede)).toBeVisible();
  expect(page.url()).toBe(before);

  // La langue survit au changement de page : elle n'est pas dans l'URL, elle
  // est dans le stockage.
  await page.goto("/secteurs/sante");
  await expect(page.locator("h1")).toHaveText(en.sectors.sante.name);
});
