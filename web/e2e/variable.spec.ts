import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("un plan est créé, la prime d’une facture soldée est validée puis visible", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/plans-variable");
  await page.getByRole("button", { name: "Nouveau plan" }).click();
  await page.getByLabel("Bénéficiaire").selectOption({ label: "Selim BOUAILA" });
  await page.getByLabel("À partir du").fill("2026-01-01");
  await page.getByRole("button", { name: "Créer le plan" }).click();
  // La facture d'octobre de Léa a été soldée dans le parcours « encaissements ».
  const line = page.getByRole("row", { name: /Selim BOUAILA.*octobre 2026.*Léa MOREAU/ });
  await line.getByRole("button", { name: "Valider la prime" }).click();
  await expect(line).toContainText("Validée");

  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/ma-variable");
  await expect(page.getByRole("row", { name: /octobre 2026.*Léa MOREAU/ })).toContainText("Validée");
});
