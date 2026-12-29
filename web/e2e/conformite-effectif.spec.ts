import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV saisit une fiche de personnel, l’effectif et le seuil évoluent, un commercial est refusé", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/conformite/effectif");
  await expect(page.getByRole("heading", { name: "Effectif et seuils" })).toBeVisible();
  await expect(page.getByRole("row", { name: /11 salariés.*Non concernée/ })).toBeVisible();

  await page.getByRole("button", { name: "Saisir une fiche" }).click();
  await page.getByLabel("Personne").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Emploi").fill("Développeuse Java");
  await page.getByLabel("Quotité (%)").fill("80");
  await page.getByLabel("Date d’entrée").fill("2026-01-05");
  await page.getByRole("button", { name: "Enregistrer la fiche" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Enregistré." })).toBeVisible();
  await expect(page.getByRole("row", { name: /Léa MOREAU.*80 %.*Oui/ })).toBeVisible();
  await expect(page.getByTestId("effectif-date")).toHaveText("0,8");

  // Un contrat exclu ne compte pas : même personne, apprentissage.
  await page.getByRole("button", { name: "Saisir une fiche" }).click();
  await page.getByLabel("Personne").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Emploi").fill("Développeuse Java");
  await page.getByLabel("Type de contrat").selectOption({ label: "Apprentissage" });
  await page.getByLabel("Date d’entrée").fill("2026-01-05");
  await page.getByRole("button", { name: "Enregistrer la fiche" }).click();
  await expect(page.getByTestId("effectif-date")).toHaveText("0");

  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/conformite/effectif");
  await expect(page).toHaveURL(/\/refuse/);
});
