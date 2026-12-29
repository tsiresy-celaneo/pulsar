import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’administrateur modifie un seuil et un référentiel, un commercial n’y accède pas", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/parametres");
  await expect(page.getByRole("heading", { name: "Paramètres", exact: true })).toBeVisible();

  // Borne refusée, puis valeur acceptée et tracée dans l’historique.
  const cap = page.getByLabel("Plafond hôtel par nuit").locator("xpath=ancestor::form");
  await page.getByLabel("Plafond hôtel par nuit").fill("5000");
  await cap.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("la valeur doit être comprise entre")).toBeVisible();
  await page.getByLabel("Plafond hôtel par nuit").fill("160");
  await cap.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("row", { name: /Plafond hôtel par nuit.*150.*160/ })).toBeVisible();

  // Nouvelle valeur de référentiel, proposée dans le formulaire des leads.
  const add = page.getByLabel("Nouvelle valeur pour Sources des leads");
  await add.fill("Webinaire");
  await add.locator("xpath=ancestor::form").getByRole("button", { name: "Ajouter" }).click();
  await expect(page.getByLabel("Libellé de Webinaire")).toBeVisible();
  await page.goto("/leads");
  await page.getByRole("button", { name: "Ajouter un lead" }).click();
  await expect(page.getByLabel("Source").locator("option", { hasText: "Webinaire" })).toHaveCount(1);

  // Désactivée : plus proposée, mais jamais supprimée.
  await page.goto("/parametres");
  await page.getByLabel("Libellé de Webinaire").locator("xpath=ancestor::div[contains(@class,'flex-wrap')][1]").getByRole("button", { name: "Désactiver" }).click();
  await expect(page.getByLabel("Libellé de Webinaire")).toBeVisible();
  await page.goto("/leads");
  await page.getByRole("button", { name: "Ajouter un lead" }).click();
  await expect(page.getByLabel("Source").locator("option", { hasText: "Webinaire" })).toHaveCount(0);

  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/parametres");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
});
