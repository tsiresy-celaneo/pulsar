import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("jalons, facture Pennylane simulée, règlement et incident d’une affaire signée", async ({ page }) => {
  await signIn(page, "julie.leroy@celaneo.test");
  await page.goto("/solution");
  await page.getByRole("button", { name: "Nouvelle affaire" }).click();
  await page.getByLabel("Intitulé").fill("Plateforme documentaire");
  await page.getByLabel("Société et contact").selectOption({ label: "Banque Arcadia · Claire MORVAN" });
  await page.getByLabel("Montant forfait").fill("40000");
  await page.getByLabel("Douleur et enjeu client").fill("Documents dispersés");
  await page.getByRole("button", { name: "Créer l’affaire" }).click();
  await expect(page.getByRole("heading", { name: "Plateforme documentaire" })).toBeVisible();
  for (const stage of ["Découverte", "Atelier / cadrage", "Proposition", "Négociation", "Accord verbal", "Signé"]) {
    await page.getByRole("button", { name: `Passer à « ${stage} »` }).click();
  }
  await expect(page.getByText(/SOL-2026-\d{4}/).first()).toBeVisible();

  await page.getByRole("link", { name: "Jalons et factures" }).click();
  await page.getByLabel("Intitulé du jalon").fill("Cadrage");
  await page.getByLabel("Montant HT du jalon").fill("50000");
  await page.getByLabel("Échéance").fill("2026-12-01");
  await page.getByRole("button", { name: "Ajouter le jalon" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "dépasse" })).toBeVisible();
  // Le formulaire est vidé après un refus : tout est ressaisi.
  await page.getByLabel("Intitulé du jalon").fill("Cadrage");
  await page.getByLabel("Montant HT du jalon").fill("15000");
  await page.getByLabel("Échéance").fill("2026-12-01");
  await page.getByRole("button", { name: "Ajouter le jalon" }).click();
  await expect(page.getByRole("cell", { name: "Cadrage" })).toBeVisible();
  await page.getByRole("button", { name: "Marquer atteint" }).click();
  await expect(page.getByText("Atteint, à facturer")).toBeVisible();
  // La commerciale ne facture pas : c'est l'ADV.
  await expect(page.getByRole("button", { name: "Émettre la facture" })).toHaveCount(0);

  await page.getByRole("link", { name: "Incidents" }).click();
  await page.getByLabel("Description").fill("Retard sur l’atelier");
  await page.getByRole("button", { name: "Déclarer" }).click();
  await expect(page.getByText("Retard sur l’atelier")).toBeVisible();

  await page.getByRole("link", { name: "Fiche contrat" }).click();
  await page.getByLabel("Périmètre").fill("Lot GED");
  await page.getByRole("button", { name: "Enregistrer la fiche" }).click();
  await expect(page.getByText("Enregistré.")).toBeVisible();
  const url = page.url();

  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto(url.replace("/contrat", "/jalons"));
  await page.getByRole("button", { name: "Émettre la facture" }).click();
  await expect(page.getByText(/PL-2026-\d{5}/)).toBeVisible();
  await page.getByLabel("Date de règlement de Cadrage").fill("2026-11-10");
  await page.getByRole("button", { name: "Enregistrer le règlement" }).click();
  await expect(page.getByText("Réglé", { exact: true })).toBeVisible();
});
