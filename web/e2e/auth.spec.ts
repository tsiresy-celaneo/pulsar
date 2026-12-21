import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("un visiteur non connecté est renvoyé à la connexion", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/connexion/);
});

test("première connexion avec activation, puis reconnexion avec le code", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await expect(page.getByRole("heading", { name: "Bonjour Selim" })).toBeVisible();
  await signIn(page, "selim.bouaila@celaneo.test");
  await expect(page.getByRole("heading", { name: "Bonjour Selim" })).toBeVisible();
});

test("un mot de passe faux est refusé", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill("selim.bouaila@celaneo.test");
  await page.getByLabel("Mot de passe").fill("Mauvais-Mot-2026!");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("alert").first()).toContainText("incorrect");
});
