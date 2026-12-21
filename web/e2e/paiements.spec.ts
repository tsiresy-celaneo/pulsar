import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("la facture rapprochée se suit jusqu’à l’encaissement", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/factures");
  // Facture lue lors du parcours « facturation » : 12 000 € HT.
  const invoice = page.getByRole("region", { name: "Facture F-2026-101" });
  await expect(invoice).toContainText("Non payée");
  await expect(invoice).toContainText("31 déc. 2026");
  await invoice.getByText("Encaisser ou suspendre").click();
  await invoice.getByLabel("Montant TTC (€)").fill("14400");
  await invoice.getByRole("button", { name: "Enregistrer l’encaissement" }).click();
  await expect(invoice.getByText("Soldée")).toBeVisible();
});
