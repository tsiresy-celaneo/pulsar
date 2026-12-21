import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("le commercial voit ses marges et son pipeline en colonnes", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/marges");
  await expect(page.getByRole("row", { name: /Léa MOREAU/ })).toContainText("%");
  await page.goto("/besoins?vue=pipeline");
  await expect(page.getByRole("region", { name: "Contrat signé" }).getByRole("link", { name: "Développeuse Java senior" })).toBeVisible();
  await page.goto("/forecast");
  await expect(page.getByRole("heading", { name: "Forecast" })).toBeVisible();
});
