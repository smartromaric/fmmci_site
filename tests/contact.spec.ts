import { expect, test } from "@playwright/test";
import { fr } from "../lib/content/fr";

/**
 * Les états d'échec sont honnêtes. Tant qu'aucune boîte de réception n'est
 * configurée, le formulaire doit le dire — et surtout ne jamais afficher un
 * accusé d'envoi.
 */

test("la route de contact refuse d'inventer un envoi quand rien n'est branché", async ({
  request,
}) => {
  const response = await request.post("/api/contact", {
    data: { name: "Test", email: "test@example.com", message: "Bonjour" },
  });
  expect(response.status()).toBe(503);
  expect(await response.json()).toEqual({ code: "not_configured" });
});

test("le formulaire annonce que la réception n'est pas branchée", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel(fr.contact.form.name).fill("Aya Koné");
  await page.getByLabel(fr.contact.form.email).fill("aya@example.com");
  await page.getByLabel(fr.contact.form.message).fill("Demande de renseignements.");
  await page.getByRole("button", { name: fr.contact.form.submit }).click();

  const status = page.getByTestId("contact-status");
  await expect(status).toContainText(fr.contact.form.notConfigured);
  await expect(status).not.toContainText(fr.contact.form.success);
});

test("le formulaire refuse une adresse mal formée avant d'appeler le serveur", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel(fr.contact.form.name).fill("Aya Koné");
  await page.getByLabel(fr.contact.form.email).fill("pas-une-adresse");
  await page.getByLabel(fr.contact.form.message).fill("Demande.");
  await page.getByRole("button", { name: fr.contact.form.submit }).click();
  await expect(page.getByText(fr.contact.form.invalidEmail)).toBeVisible();
  await expect(page.getByTestId("contact-status")).toBeEmpty();
});

test("la page contact dit qu'aucune coordonnée n'est vérifiable", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByTestId("gap-panel")).toContainText("Adresse du siège");
  // Le canal vérifiable, lui, est bien là.
  await expect(page.getByRole("link", { name: "LinkedIn" }).first()).toBeVisible();
});
