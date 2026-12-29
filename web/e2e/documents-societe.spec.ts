import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV dépose un Kbis bientôt périmé, l’alerte apparaît dans Ma journée, un commercial lit sans déposer", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/documents-societe");
  await page.getByRole("button", { name: "Déposer une version" }).click();
  await page.getByLabel("Type de document").selectOption({ label: "Kbis" });
  await page.getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await page.getByLabel("Émis le").fill("2026-08-15");
  await page.getByRole("button", { name: "Déposer le document" }).click();
  const row = page.getByRole("row", { name: /Kbis.*piece\.pdf/ }).first();
  await expect(row).toContainText("Bientôt périmé");

  // Nouvelle version : l'ancienne passe à l'historique.
  await page.getByRole("button", { name: "Déposer une version" }).click();
  await page.getByLabel("Type de document").selectOption({ label: "Kbis" });
  await page.getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await page.getByLabel("Émis le").fill("2026-11-02");
  await page.getByRole("button", { name: "Déposer le document" }).click();
  await expect(page.getByRole("row", { name: /Kbis.*piece\.pdf.*Valide/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Kbis.*15\/08\/2026/ })).toHaveCount(0);

  // Une attestation URSSAF émise il y a presque 3 mois alimente aussi Ma journée.
  await page.getByRole("button", { name: "Déposer une version" }).click();
  await page.getByLabel("Type de document").selectOption({ label: "Attestation de vigilance URSSAF" });
  await page.getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await page.getByLabel("Émis le").fill("2026-08-15");
  await page.getByRole("button", { name: "Déposer le document" }).click();
  await page.goto("/");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("Document de la société bientôt périmé");

  await page.goto("/documents-societe");
  const href = await page.getByRole("row", { name: /Kbis.*Valide/ }).getByRole("link", { name: "piece.pdf" }).getAttribute("href");

  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/documents-societe");
  await expect(page.getByRole("heading", { name: "Documents de la société" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Déposer le document" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Déposer une version" })).toHaveCount(0);
  expect((await page.request.get(href!)).status()).toBe(200);

  await signIn(page, "lea.moreau@celaneo.test");
  expect((await page.request.get(href!)).status()).toBe(404);
  await page.goto("/documents-societe");
  await expect(page).toHaveURL(/\/refuse/);
});
