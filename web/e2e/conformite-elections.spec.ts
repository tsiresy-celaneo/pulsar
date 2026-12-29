import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV mène une élection du CSE du calendrier à la proclamation, le PV reste protégé", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  // La candidate doit avoir une fiche de personnel et plus d’un an d’ancienneté.
  await page.goto("/conformite/effectif");
  await page.getByRole("button", { name: "Saisir une fiche" }).click();
  await page.getByLabel("Personne").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Emploi").fill("Développeuse Java");
  await page.getByLabel("Date d’entrée").fill("2024-01-05");
  await page.getByRole("button", { name: "Enregistrer la fiche" }).click();
  await expect(page.getByRole("row", { name: /Léa MOREAU.*Développeuse Java.*2024/ })).toBeVisible();

  await page.goto("/conformite/elections");
  await page.getByLabel("Intitulé").fill("Élections du CSE 2026");
  await page.getByLabel("Premier tour", { exact: true }).fill("2026-11-02");
  await page.getByRole("button", { name: "Créer le calendrier électoral" }).click();
  const calendar = page.getByRole("region", { name: "Élections du CSE 2026" });
  await expect(calendar.getByRole("row", { name: /Information des salariés.*En retard/ })).toBeVisible();

  await calendar.getByLabel("Candidat").selectOption({ label: "Léa MOREAU" });
  await calendar.getByRole("button", { name: "Enregistrer la candidature" }).click();
  await expect(calendar.getByRole("row", { name: /Léa MOREAU.*Liste libre/ })).toBeVisible();

  // Le PV ne peut pas être clôturé avant le scrutin, ni sans résultat.
  await calendar.getByRole("row", { name: /^Procès-verbaux/ }).getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await calendar.getByRole("row", { name: /^Procès-verbaux/ }).getByLabel("Date de proclamation").fill("2026-11-04");
  await calendar.getByRole("button", { name: "Clôturer avec le PV" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "scrutins" })).toBeVisible();

  await calendar.getByRole("row", { name: /^Premier tour/ }).getByRole("button", { name: "Clôturer" }).click();
  await expect(calendar.getByRole("row", { name: /^Premier tour.*Fait/ })).toBeVisible();
  await calendar.getByLabel("Résultat de Léa MOREAU").selectOption({ label: "Titulaire" });
  await calendar.getByRole("row", { name: /Léa MOREAU/ }).getByRole("button", { name: "Enregistrer" }).click();
  await expect(calendar.getByRole("row", { name: /Léa MOREAU.*Titulaire/ })).toBeVisible();

  await calendar.getByRole("row", { name: /^Procès-verbaux/ }).getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await calendar.getByRole("row", { name: /^Procès-verbaux/ }).getByLabel("Date de proclamation").fill("2026-11-04");
  await calendar.getByRole("button", { name: "Clôturer avec le PV" }).click();
  await expect(calendar.getByText("Terminée")).toBeVisible();
  await expect(calendar.getByRole("row", { name: /Léa MOREAU.*Titulaire.*En cours.*2031/ })).toBeVisible();
  const href = await calendar.getByRole("link", { name: "piece.pdf" }).getAttribute("href");
  expect((await page.request.get(href!)).status()).toBe(200);

  await signIn(page, "selim.bouaila@celaneo.test");
  expect((await page.request.get(href!)).status()).toBe(404);
});
