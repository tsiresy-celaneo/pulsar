import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("un fil entre deux personnes : non-lu, notification, réponse, et fermé aux autres", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/messages");
  await page.getByRole("button", { name: "Nouveau fil" }).click();
  await page.getByLabel("Sujet").fill("Staffing Java");
  await page.getByLabel("Destinataires").selectOption({ label: "Camille MAROIS" });
  await page.getByRole("textbox", { name: /^Message/ }).fill("Peux-tu regarder le besoin Java ?");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByRole("heading", { name: "Staffing Java" })).toBeVisible();
  const url = page.url();

  // La destinataire est notifiée, lit le fil (le non-lu disparaît) et répond.
  await signIn(page, "camille.marois@celaneo.test");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("1 message(s) non lu(s)");
  await page.goto("/messages");
  await expect(page.getByRole("row", { name: /Staffing Java/ })).toContainText("1 non lu(s)");
  await page.getByRole("link", { name: "Staffing Java" }).click();
  await expect(page.getByText("Peux-tu regarder le besoin Java ?")).toBeVisible();
  await page.getByLabel("Votre réponse").fill("Je m’en occupe.");
  await page.getByRole("button", { name: "Répondre" }).click();
  await expect(page.getByText("Je m’en occupe.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("message(s) non lu(s)")).toHaveCount(0);

  // L'auteur voit la réponse comme non lue.
  await signIn(page, "selim.bouaila@celaneo.test");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("1 message(s) non lu(s)");

  // Une troisième personne, même administrateur, n'a ni le fil ni son contenu.
  await signIn(page, "nicolas.rolland@celaneo.test");
  const response = await page.goto(url);
  expect(response?.status()).toBe(404);
  await page.goto("/messages");
  await expect(page.getByText("Staffing Java")).toHaveCount(0);
});
