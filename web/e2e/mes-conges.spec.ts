import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("une demande de congé est validée par le manager et apparaît dans le CRA", async ({ page }) => {
  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/mes-conges");
  await page.getByRole("button", { name: "Nouvelle demande" }).click();
  await page.getByLabel("Du", { exact: true }).fill("2026-11-12");
  await page.getByLabel("Au", { exact: true }).fill("2026-11-13");
  await page.getByRole("button", { name: "Envoyer la demande" }).click();
  await expect(page.getByRole("row", { name: /Congé payé/ })).toContainText("En attente");

  await signIn(page, "jessica.vasseur@celaneo.test");
  const task = page.getByRole("listitem").filter({ hasText: "Absence à valider" });
  await task.getByRole("link", { name: "Décider" }).click();
  const row = page.getByRole("row", { name: /Léa MOREAU/ });
  await row.getByRole("button", { name: "Valider" }).click();
  await expect(row).toContainText("Validée");

  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/mon-cra?mois=2026-11");
  await expect(page.getByText("jeu. 12 · absent")).toBeVisible();
});
