import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("un commercial ne voit pas les dossiers d’un autre, son responsable de BU les voit", async ({ page }) => {
  // Le besoin et le contrat ont été créés par Selim dans les parcours précédents.
  await signIn(page, "karim.bensalem@celaneo.test");
  await page.goto("/besoins");
  await expect(page.getByText("Aucun besoin pour le moment.")).toBeVisible();
  await page.goto("/besoins/1");
  await expect(page.getByRole("heading", { name: "Développeuse Java senior" })).toHaveCount(0);
  await page.goto("/contrats/1");
  await expect(page.getByText("CM-2026-0001")).toHaveCount(0);

  await signIn(page, "sophie.giraud@celaneo.test");
  await page.goto("/besoins");
  await expect(page.getByRole("link", { name: "Développeuse Java senior" })).toBeVisible();
});

test("l’administrateur rattache un commercial à un responsable", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/utilisateurs");
  const row = page.getByRole("row", { name: /karim\.bensalem/ });
  await row.getByLabel("Responsable de Karim BENSALEM").selectOption({ label: "Sophie GIRAUD" });
  await row.getByRole("button", { name: "Rattacher" }).click();
  await expect(row.getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(row.getByLabel("Responsable de Karim BENSALEM").locator("option:checked")).toHaveText("Sophie GIRAUD");
});
