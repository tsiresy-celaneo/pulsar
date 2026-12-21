import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("la salariée dépose une pièce, l’ADV la valide, elle reste téléchargeable", async ({ page }) => {
  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/mon-dossier");
  await expect(page.getByText("Dossier complet")).toBeVisible();
  await page.getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await page.getByLabel("Établie le").fill("2026-09-01");
  await page.getByRole("button", { name: "Déposer" }).click();
  await expect(page.getByRole("row", { name: /piece\.pdf/ })).toContainText("À valider");

  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/dossiers");
  await page.getByRole("link", { name: "Léa MOREAU" }).click();
  const row = page.getByRole("row", { name: /piece\.pdf/ });
  await row.getByRole("button", { name: "Valider" }).click();
  await expect(row).toContainText("Validée");
  const href = await row.getByRole("link", { name: "piece.pdf" }).getAttribute("href");
  expect((await page.request.get(href!)).status()).toBe(200);

  // Une autre personne ne peut pas télécharger la pièce.
  await signIn(page, "selim.bouaila@celaneo.test");
  expect((await page.request.get(href!)).status()).toBe(404);
});
