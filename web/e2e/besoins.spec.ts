import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("un commercial crée puis qualifie un besoin ESN", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");

  // Jeu de données propre au test.
  await page.goto("/societes");
  await page.getByRole("button", { name: "Nouvelle société" }).click();
  await page.getByLabel("Rechercher dans la base INSEE").fill("arcadia");
  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(page.getByLabel("Résultat INSEE")).toBeVisible();
  await page.getByRole("button", { name: "Créer la société" }).click();
  await page.getByRole("button", { name: "Nouveau contact" }).click();
  await page.getByLabel("Prénom").fill("Claire");
  await page.getByLabel("Nom", { exact: true }).fill("Morvan");
  await page.getByRole("button", { name: "Ajouter le contact" }).click();
  await expect(page.getByRole("row", { name: /Claire MORVAN/ })).toBeVisible();

  await page.goto("/besoins");
  await page.getByRole("button", { name: "Nouveau besoin" }).click();
  await page.getByLabel("Intitulé").fill("Développeuse Java senior");
  await page.getByLabel("Société et contact").selectOption({ label: "Banque Arcadia · Claire MORVAN" });
  await page.getByLabel("Reçu le").fill("2026-11-02T09:00");
  await page.getByLabel("TJM visé (€ HT)").fill("620");
  await page.getByRole("button", { name: "Créer le besoin" }).click();

  await expect(page.getByRole("heading", { name: "Développeuse Java senior" })).toBeVisible();
  await expect(page.getByText("Besoin reçu")).toBeVisible();
  // Du lundi 2 au mardi 10 novembre à 9 h : 54 heures ouvrées, au-delà des 48 h.
  await expect(page.getByText("54 h ouvrées")).toBeVisible();
  await expect(page.getByText(/74\s?400/)).toBeVisible();

  await page.getByRole("button", { name: "Qualifier le besoin" }).click();
  await expect(page.getByText("Besoin qualifié")).toBeVisible();
});
