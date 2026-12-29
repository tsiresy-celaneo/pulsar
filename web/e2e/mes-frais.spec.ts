import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("une dépense est déclarée avec justificatif puis validée", async ({ page }) => {
  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/mes-frais");
  await page.getByRole("button", { name: "Nouvelle dépense" }).click();
  await page.getByLabel("Date", { exact: true }).fill("2026-11-05");
  await page.getByLabel("Montant TTC (€)").fill("18,50");
  await page.getByLabel("Dont TVA (€)").fill("1,68");
  await page.getByRole("button", { name: "Déclarer la dépense" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "justificatif" })).toBeVisible();
  await page.getByLabel("Date", { exact: true }).fill("2026-11-05");
  await page.getByLabel("Montant TTC (€)").fill("18,50");
  await page.getByLabel("Dont TVA (€)").fill("1,68");
  await page.getByLabel("Justificatif").setInputFiles("e2e/piece.pdf");
  await page.getByRole("button", { name: "Déclarer la dépense" }).click();
  await expect(page.getByRole("row", { name: /Repas/ })).toContainText("À valider");

  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/frais");
  const row = page.getByRole("row", { name: /Léa MOREAU/ });
  await expect(row).toContainText("16,82");
  await row.getByRole("button", { name: "Valider" }).click();
  await expect(row).toContainText("Validée");
});
