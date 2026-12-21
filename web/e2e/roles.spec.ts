import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("chaque rôle ne voit que ses écrans", async ({ page }) => {
  await signIn(page, "lea.moreau@celaneo.test");
  const nav = page.getByRole("navigation", { name: "Navigation" });
  await expect(nav.getByRole("link")).toHaveText(["Ma journée", "Mon CRA"]);
  await page.goto("/utilisateurs");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
});

test("un administrateur crée un compte puis le désactive", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/utilisateurs");
  await page.getByLabel("Nom").fill("Paul TEST");
  await page.getByLabel("Email").fill("paul.test@celaneo.test");
  await page.getByLabel("Mot de passe provisoire").fill("Pulsar-Demo-2026!");
  await page.getByLabel("Commercial").check();
  await page.getByRole("button", { name: "Créer le compte" }).click();
  const row = page.getByRole("row", { name: /Paul TEST/ });
  await expect(row).toContainText("Actif");
  await row.getByRole("button", { name: "Désactiver" }).click();
  await expect(row).toContainText("Désactivé");
});
