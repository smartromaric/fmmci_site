import { expect, test } from "@playwright/test";
import { fr } from "../lib/content/fr";
import {
  DIVISION_SLUGS,
  GROUP_SLUGS,
  SECTOR_SLUGS,
  SENTINEL_SLUGS,
  SUPERMAP_SLUGS,
} from "../lib/routes";

/** Toutes les routes du site, construites depuis la même source que la navigation. */
const ROUTES = [
  "/",
  "/contact",
  "/sentinel",
  ...GROUP_SLUGS.map((slug) => `/groupe/${slug}`),
  ...DIVISION_SLUGS.map((slug) => `/divisions/${slug}`),
  ...SECTOR_SLUGS.map((slug) => `/secteurs/${slug}`),
  ...SUPERMAP_SLUGS.map((slug) => `/supermap/${slug}`),
  ...SENTINEL_SLUGS.map((slug) => `/sentinel/${slug}`),
];

test("les trente-trois routes répondent, avec un titre unique et sans erreur", async ({ page }) => {
  // Trente-trois routes compilées à la demande par le serveur de développement :
  // la limite par défaut ne suffit pas au premier passage.
  test.setTimeout(600_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${page.url()} — ${message.text()}`);
  });

  for (const route of ROUTES) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    expect(await page.locator("h1").count(), route).toBe(1);
    expect((await page.locator("h1").innerText()).trim().length, route).toBeGreaterThan(0);
  }

  expect(errors).toEqual([]);
});

test("le pied de page porte le rôle contentinfo et l'attribution cartographique", async ({
  page,
}) => {
  await page.goto("/divisions/equipement");
  // Un <footer> imbriqué dans <main> ne porterait pas ce rôle.
  const footer = page.getByRole("contentinfo");
  await expect(footer).toBeVisible();
  await expect(footer).toContainText("geoBoundaries");
  await expect(footer).toContainText("CC BY 4.0");
});

test("les pages sans contenu réel affichent leur liste de manques", async ({ page }) => {
  await page.goto("/groupe/vision");
  const gaps = page.getByTestId("gap-panel");
  await expect(gaps).toBeVisible();
  await expect(gaps).toContainText(fr.gaps.title);
  for (const item of fr.group.vision.gaps!) {
    await expect(gaps).toContainText(item);
  }
});

test("aucune page ne prétend un chiffre que le site actuel ne documente pas", async ({ page }) => {
  // Garde-fou volontairement grossier : ces formulations sont celles qui
  // apparaissent quand on invente des références. Aucune ne doit exister.
  const forbidden = [/\+\s?\d+\s+(clients|projets|références)/i, /depuis\s+19\d\d/i, /\d+\s+ans d'expérience/i];
  for (const route of ["/", "/divisions/technologie", "/divisions/equipement", "/contact"]) {
    await page.goto(route);
    const text = await page.locator("body").innerText();
    for (const pattern of forbidden) {
      expect(text, `${route} / ${pattern}`).not.toMatch(pattern);
    }
  }
});

test("le menu mobile est un dialogue natif, fermable au clavier", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const dialog = page.locator("dialog");
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: fr.ui.menu, exact: true }).click();
  await expect(dialog).toBeVisible();
  // Modal natif : le fond est inerte et Échap ferme, sans une ligne de JS.
  await expect(page.evaluate(() => document.querySelector("dialog")!.matches(":modal"))).resolves.toBe(
    true,
  );

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("le méga-menu de bureau s'ouvre au clavier et se ferme avec Échap", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: fr.nav.divisions }).click();
  await expect(page.getByRole("link", { name: fr.divisions.motors.name }).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".mega-panel")).toHaveCount(0);
});
