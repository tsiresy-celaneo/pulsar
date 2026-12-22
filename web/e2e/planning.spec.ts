import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("planning des ressources et trésorerie", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/planning");
  const lea = page.getByRole("row", { name: /Léa MOREAU/ });
  await expect(lea).toContainText("Banque Arcadia");
  await expect(page.getByRole("row", { name: /Camille MAROIS/ })).toHaveCount(0); // Delivery, pas salarié

  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/tresorerie?solde=50000");
  await expect(page.getByRole("heading", { name: "Trésorerie prévisionnelle" })).toBeVisible();
  await expect(page.getByRole("row", { name: /novembre 2026/ })).toContainText("€");
});
