import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("un commercial crée une société depuis l’INSEE puis un contact", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/societes");
  await page.getByRole("button", { name: "Nouvelle société" }).click();
  await page.getByLabel("Rechercher dans la base INSEE").fill("helios");
  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(page.getByLabel("Résultat INSEE")).toBeVisible();
  await page.getByRole("button", { name: "Créer la société" }).click();
  await expect(page.getByRole("heading", { name: "Groupe Hélios" })).toBeVisible();

  await page.getByRole("button", { name: "Nouveau contact" }).click();
  await page.getByLabel("Prénom").fill("marc");
  await page.getByLabel("Nom", { exact: true }).fill("laurent");
  await page.getByLabel("Email").fill("marc.laurent@helios.test");
  await page.getByRole("button", { name: "Ajouter le contact" }).click();
  await expect(page.getByRole("row", { name: /Marc LAURENT/ })).toBeVisible();
});
