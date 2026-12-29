import { expect, test } from "@playwright/test";
import { openNavGroup, signIn } from "./helpers";

test("mission freelance : contrat fournisseur, relevé, bon à facturer, virement SEPA", async ({ page }) => {
  test.setTimeout(90_000);
  // Un commercial signe un freelance sur un nouveau besoin.
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/candidats");
  await page.getByRole("button", { name: "Ajouter un candidat" }).click();
  await page.getByLabel("Prénom").fill("Romain");
  await page.getByLabel("Nom", { exact: true }).fill("Duval");
  await page.getByLabel("Titre").fill("Consultant data");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("row", { name: /Romain DUVAL/ })).toBeVisible();
  await page.goto("/besoins");
  await page.getByRole("button", { name: "Nouveau besoin" }).click();
  await page.getByLabel("Intitulé").fill("Mission data freelance");
  await page.getByLabel("Société et contact").selectOption({ label: "Banque Arcadia · Claire MORVAN" });
  await page.getByLabel("TJM visé (€ HT)").fill("600");
  await page.getByRole("button", { name: "Créer le besoin" }).click();
  await page.getByRole("tab", { name: /Candidats positionnés/ }).click();
  await page.getByLabel("Candidat", { exact: true }).selectOption({ label: "Romain DUVAL · Consultant data" });
  await page.getByRole("button", { name: "Positionner" }).click();
  const positioned = page.getByRole("row", { name: /Romain DUVAL/ });
  for (const status of ["Retenu", "Contrat signé"]) {
    await positioned.getByLabel("Statut de Romain DUVAL").selectOption({ label: status });
    await positioned.getByRole("button", { name: "Valider" }).click();
    await expect(positioned.locator("td").nth(2)).toHaveText(status);
  }

  // L'ADV crée le fournisseur, le rattache et active la mission.
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/fournisseurs");
  await page.getByRole("button", { name: "Nouveau fournisseur" }).click();
  const supplier = page.getByRole("dialog", { name: "Nouveau fournisseur" });
  await supplier.getByLabel("Raison sociale").fill("DUVAL CONSEIL");
  await supplier.getByLabel("SIRET").fill("12345678900012");
  await supplier.getByLabel("IBAN").fill("FR7630006000011234567890189");
  await supplier.getByRole("button", { name: "Créer le fournisseur" }).click();
  await page.getByRole("button", { name: "Rattacher un contrat" }).click();
  const link = page.getByRole("dialog", { name: "Contrat fournisseur d’une mission" });
  await link.getByLabel("Tarif d’achat").fill("450");
  await link.getByRole("button", { name: "Rattacher" }).click();
  for (const [type, code] of [["Attestation URSSAF", "ABC123"], ["Kbis", ""]]) {
    await page.getByRole("button", { name: "Enregistrer une attestation" }).click();
    const attestation = page.getByRole("dialog", { name: "Attestation de vigilance" });
    await attestation.getByLabel("Pièce").selectOption({ label: type });
    await attestation.getByLabel("Émise le").fill("2026-11-01");
    await attestation.getByLabel("Code de sécurité").fill(code);
    await attestation.getByRole("button", { name: "Enregistrer l’attestation" }).click();
    // La ligne du fournisseur confirme l'enregistrement avant la pièce suivante.
    await expect(page.getByRole("row", { name: /DUVAL CONSEIL/ })).not.toContainText(type === "Kbis" ? "Kbis" : "URSSAF");
  }
  await expect(page.getByRole("row", { name: /DUVAL CONSEIL/ })).toContainText("À jour");

  await page.goto("/contrats");
  await page.getByRole("link", { name: "CM-2026-0002" }).click();
  await page.getByRole("tab", { name: /Activation/ }).click();
  await page.getByLabel("Ressource (salarié ou freelance)").selectOption({ label: "Romain DUVAL" });
  await page.getByLabel("Début").fill("2026-10-01");
  await page.getByLabel("Fin").fill("2027-03-31");
  await page.getByLabel("Signé le").fill("2026-09-25");
  await page.getByLabel("Questionnaire de mission").check();
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("list", { name: "Conditions non remplies" })).toHaveCount(0);
  await page.getByRole("button", { name: "Activer le contrat" }).click();
  await expect(page.getByText("Actif", { exact: true })).toBeVisible();

  // Le freelance déclare son relevé : pas d'attestation, pas d'écran salarié.
  await signIn(page, "romain.duval@celaneo.test");
  await openNavGroup(page, "Mon espace");
  await expect(page.getByRole("navigation", { name: "Navigation" }).getByRole("link")).toHaveText(["Ma journée", "Mon relevé d’activité", "Mes bons à facturer"]);
  await page.goto("/mon-releve?mois=2026-10");
  await page.getByRole("button", { name: "Soumettre mon relevé" }).click();
  await expect(page.getByText("Soumis", { exact: true })).toBeVisible();
  await page.goto("/mes-frais");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();

  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/cra?mois=2026-10");
  const sheet = page.getByRole("row", { name: /Romain DUVAL/ });
  await sheet.getByRole("button", { name: "Contrôler" }).click();
  await sheet.getByRole("button", { name: "Verrouiller" }).click();
  await expect(sheet).toContainText("Verrouillé");

  await signIn(page, "romain.duval@celaneo.test");
  await page.goto("/mes-bons");
  const order = page.getByRole("region", { name: "Bon octobre 2026" });
  await expect(order).toContainText(/9\s?900,00/);
  await order.getByLabel("Numéro de facture").fill("DC-2026-010");
  await order.getByRole("button", { name: "Déposer ma facture" }).click();
  await expect(order.getByText("Facture DC-2026-010 reçue")).toBeVisible();

  // L'administrateur génère les virements.
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/fournisseurs");
  await page.getByRole("button", { name: "Générer les virements SEPA" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("alertdialog").getByRole("button", { name: "Confirmer" }).click();
  expect((await download).suggestedFilename()).toBe("virements-sepa.xml");
  await page.reload();
  await expect(page.getByRole("row", { name: /DC-2026-010/ })).toContainText("Payée");
});
