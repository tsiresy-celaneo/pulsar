import { expect, test } from "@playwright/test";
import { openNavGroup, signIn } from "./helpers";

test("la direction consulte les statistiques, change de période et exporte en CSV", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await openNavGroup(page, "Pilotage");
  await page.getByRole("navigation", { name: "Navigation" }).getByRole("link", { name: "Statistiques" }).click();
  await expect(page.getByRole("heading", { name: "Statistiques", level: 1 })).toBeVisible();
  for (const name of ["Chiffre d’affaires facturé", "Marge brute", "Taux d’occupation", "Conversion des besoins", "Solution : CA signé", "Encaissements", "Retard moyen d’encaissement", "Absentéisme", "Appels de prospection", "Leads convertis"]) {
    await expect(page.getByRole("article", { name })).toBeVisible();
  }

  await page.getByLabel("Période", { exact: true }).selectOption("trimestre");
  await page.getByLabel("Mois de référence").fill("2026-10");
  await page.getByRole("button", { name: "Afficher" }).click();
  await expect(page).toHaveURL(/periode=trimestre&ref=2026-10/);
  await expect(page.getByText("T4 2026").first()).toBeVisible();
  // Les missions de démonstration produisent du chiffre d'affaires en octobre.
  await expect(page.getByTestId("valeur-ca")).toContainText("€");
  await expect(page.getByTestId("valeur-ca")).not.toHaveText("—");
  await expect(page.getByText(/Pipeline besoins : conversion par étape/)).toBeVisible();
  await expect(page.getByRole("img", { name: /Chiffre d’affaires facturé, 6 dernières périodes/ })).toBeVisible();

  const csv = await page.request.get(await page.getByRole("link", { name: "Exporter en CSV" }).getAttribute("href") as string);
  expect(csv.status()).toBe(200);
  expect(await csv.text()).toContain("Chiffre d’affaires facturé;T4 2026");

  // Objectif annuel : la direction fixe une cible et voit l'atteinte.
  await page.getByLabel("Indicateur", { exact: true }).selectOption({ label: "Chiffre d’affaires facturé" });
  await page.getByLabel(/Objectif annuel/).fill("1000000");
  await page.getByRole("button", { name: /Enregistrer l.objectif/ }).click();
  await expect(page.getByTestId("atteint-ca")).toBeVisible();

  // Comparaison d'équipes.
  await expect(page.getByText(/Comparaison d.équipes/)).toBeVisible();
  await page.getByLabel("Vue").selectOption("bu");
  await page.getByRole("button", { name: "Comparer" }).click();
  await expect(page.getByText("Consolidé")).toBeVisible();
});

test("un commercial ne voit que les indicateurs de son domaine ; un salarié est refusé", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/statistiques");
  await expect(page.getByRole("article", { name: "Marge brute" })).toBeVisible();
  await expect(page.getByRole("article", { name: "Encaissements" })).toHaveCount(0);

  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/statistiques");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
});
