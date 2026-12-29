import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("une affaire Solution avance jusqu’à la signature et reçoit son code", async ({ page }) => {
  await signIn(page, "julie.leroy@celaneo.test");
  await page.goto("/solution");
  await page.getByRole("button", { name: "Nouvelle affaire" }).click();
  await page.getByLabel("Intitulé").fill("Gouvernance data");
  await page.getByLabel("Société et contact").selectOption({ label: "Banque Arcadia · Claire MORVAN" });
  await page.getByLabel("Montant forfait").fill("55000");
  await page.getByRole("button", { name: "Créer l’affaire" }).click();
  await expect(page.getByRole("heading", { name: "Gouvernance data" })).toBeVisible();

  const advance = async (label: string) => {
    await page.getByRole("button", { name: `Passer à « ${label} »` }).click();
  };
  await advance("Découverte");
  await advance("Atelier / cadrage");
  await advance("Proposition");
  await expect(page.getByRole("alert").filter({ hasText: "douleur" })).toBeVisible();
  await page.getByLabel("Douleur et enjeu client").fill("Données dispersées");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  for (const stage of ["Proposition", "Négociation", "Accord verbal", "Signé"]) await advance(stage);
  await expect(page.getByText("SOL-2026-0001")).toBeVisible();
});
