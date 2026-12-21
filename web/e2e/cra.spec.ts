import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("le salarié soumet son CRA, l’ADV le verrouille puis le corrige", async ({ page }) => {
  // Contrat activé par le parcours « contrats » : 1er octobre 2026 → 31 mars 2027.
  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/mon-cra?mois=2026-10");
  // Absence PayFit du 14 octobre imposée, non modifiable.
  await expect(page.getByText("mer. 14 · absent")).toBeVisible();
  await page.getByRole("button", { name: "Soumettre mon CRA" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "attestation" })).toBeVisible();
  await page.getByLabel("J’atteste").check();
  await page.getByRole("button", { name: "Soumettre mon CRA" }).click();
  // Aucune anomalie : contrôle automatique (RG-CRA-07).
  await expect(page.getByText("Contrôlé ADV")).toBeVisible();
  await expect(page.getByText("20.5 jour(s) déclaré(s)")).toBeVisible();

  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/cra?mois=2026-10");
  const row = page.getByRole("row", { name: /Léa MOREAU/ });
  await row.getByRole("button", { name: "Verrouiller" }).click();
  await expect(row).toContainText("Verrouillé");

  await row.getByRole("link", { name: "Corriger" }).click();
  await page.getByLabel("jeu. 1", { exact: true }).selectOption("0");
  await page.getByLabel("Motif de la correction").fill("Jour non travaillé");
  await page.getByRole("button", { name: "Enregistrer la correction" }).click();
  await expect(row).toContainText("v2");
  await expect(row).toContainText("19.5");
});
