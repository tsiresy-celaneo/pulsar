import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("incident, prêt de matériel et échéance RH", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/incidents");
  await page.getByRole("button", { name: "Déclarer un incident" }).click();
  await page.getByLabel("Description").fill("Retard de livraison");
  await page.getByRole("button", { name: "Déclarer" }).click();
  await expect(page.getByRole("row", { name: /Retard de livraison/ })).toContainText("Ouvert");

  await page.goto("/materiel");
  await page.getByRole("button", { name: "Ajouter du matériel" }).click();
  await page.getByLabel("Libellé").fill("PC portable");
  await page.getByLabel("Numéro de série").fill("SN-0001");
  await page.getByRole("button", { name: "Ajouter" }).click();
  const row = page.getByRole("row", { name: /SN-0001/ });
  await row.getByLabel("Prêter PC portable à").selectOption({ label: "Léa MOREAU" });
  await row.getByRole("button", { name: "Prêter" }).click();
  await expect(row.getByRole("button", { name: "Restituer" })).toBeVisible();

  await page.goto("/echeances");
  await page.getByRole("button", { name: "Nouvelle échéance" }).click();
  await page.getByLabel("Salarié").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Date").fill("2026-11-20");
  await page.getByRole("button", { name: "Ajouter l’échéance" }).click();
  await page.goto("/");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("Échéance RH à venir");
});
