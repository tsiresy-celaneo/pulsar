import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’administrateur consulte les journaux, un commercial n’y accède pas", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/audit?q=company:1");
  await expect(page.getByRole("row", { name: /company:1/ }).first()).toBeVisible();
  await page.goto("/emails");
  await expect(page.getByRole("heading", { name: "Journal des emails" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ouvrir le lien" })).toHaveCount(0);

  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/audit");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
});
