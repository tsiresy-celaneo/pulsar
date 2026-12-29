import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("la RH clôture un mois, les écritures datées dedans sont refusées, un administrateur le rouvre avec un motif", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  // Janvier 2026 : aucune activité en attente, seuls les deux points manuels restent.
  await page.goto("/conformite/cloture?mois=2026-01");
  const list = page.getByRole("list", { name: "Checklist de clôture" });
  await expect(list.getByRole("listitem").filter({ hasText: "Aucun CRA" })).toContainText("Validé");
  await page.getByRole("button", { name: "Clôturer janvier 2026" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Clôture impossible" })).toBeVisible();

  await list.getByRole("listitem").filter({ hasText: "Éléments variables" }).getByRole("button", { name: "Confirmer" }).click();
  await expect(list.getByRole("listitem").filter({ hasText: "Éléments variables" })).toContainText("Validé");
  await list.getByRole("listitem").filter({ hasText: "Encaissements et factures" }).getByRole("button", { name: "Confirmer" }).click();
  await expect(list.getByRole("listitem").filter({ hasText: "Encaissements et factures" })).toContainText("Validé");
  await page.getByRole("button", { name: "Clôturer janvier 2026" }).click();
  await expect(page.getByText("Clôturée", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Rouvrir/ })).toHaveCount(0);

  // Une écriture datée dans le mois clos est refusée (versement DAS2 du 15 janvier).
  await page.goto("/conformite/das2");
  await page.getByRole("button", { name: "Saisir un versement" }).click();
  await page.getByLabel("Bénéficiaire").fill("Cabinet Verrou");
  await page.getByLabel("Nature").selectOption({ label: "Honoraires" });
  await page.getByLabel("Date du versement").fill("2026-01-15");
  await page.getByLabel("Montant TTC (€)").fill("50");
  await page.getByRole("button", { name: "Enregistrer le versement" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "clôturée" })).toBeVisible();

  // Le mois en cours ne se clôt pas.
  await page.goto("/conformite/cloture?mois=2026-11");
  await page.getByRole("button", { name: "Clôturer novembre 2026" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "pas terminée" })).toBeVisible();

  // Seul un administrateur rouvre, avec un motif.
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/conformite/cloture?mois=2026-01");
  await page.getByLabel("Motif de réouverture").fill("Versement oublié");
  await page.getByRole("button", { name: "Rouvrir janvier 2026" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByText(/Rouverte le .*Versement oublié/)).toBeVisible();
});
