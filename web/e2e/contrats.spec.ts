import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV complète le brouillon, lève les blocages et active le contrat", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/contrats");
  // Ouvert par le parcours « candidats » (contrat signé).
  await page.getByRole("link", { name: "CM-2026-0001" }).click();
  await page.getByRole("tab", { name: /Activation/ }).click();
  const blockers = page.getByRole("list", { name: "Conditions non remplies" });
  await expect(blockers.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("button", { name: "Activer le contrat" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Activation refusée" })).toBeVisible();

  await page.getByLabel("Ressource (salarié ou freelance)").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Début").fill("2026-10-01");
  await page.getByLabel("Fin").fill("2027-03-31");
  await page.getByLabel("Signé le").fill("2026-09-25");
  await page.getByLabel("Questionnaire de mission").check();
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(blockers).toHaveCount(0);
  await page.getByRole("button", { name: "Activer le contrat" }).click();
  await expect(page.getByText("Actif", { exact: true })).toBeVisible();
});
