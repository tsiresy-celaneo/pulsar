import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("le CRA verrouillé donne une pré-facture, rapprochée avec Pennylane", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/facturation");
  // Parcours « CRA » : 20,5 j × 620 € = 12 710 €, puis correction d'un jour reportée sur le mois suivant.
  const october = page.getByRole("region", { name: /octobre 2026/ });
  await expect(october).toContainText("Prête");
  await expect(october).toContainText(/12\s?710/);

  await october.getByText("Simuler la lecture").click();
  await october.getByLabel("Numéro Pennylane").fill("F-2026-101");
  await october.getByLabel("Montant HT (€)").fill("12000");
  await october.getByRole("button", { name: "Rapprocher" }).click();
  await expect(october.getByText("Écart", { exact: true })).toBeVisible();
});
