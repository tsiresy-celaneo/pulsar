import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("onboarding en 15 étapes : démarrage RH, étape bloquée par le dossier, manager, salariée, suivi", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/onboarding");
  await page.getByLabel("Salarié").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Date d’arrivée").fill("2026-11-16");
  await page.getByRole("button", { name: "Démarrer l’onboarding" }).click();
  await expect(page.getByRole("heading", { name: "Léa MOREAU" })).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(16); // en-tête + 15 étapes

  // Étape liée au dossier : sans titre de séjour valide (hors UE), elle reste bloquée.
  const permit = page.getByRole("row", { name: /Vérifier le droit de travailler/ });
  await page.goto("/dossiers");
  await page.getByRole("link", { name: "Léa MOREAU" }).click();
  await page.getByRole("tab", { name: /Nationalité/ }).click();
  await page.getByLabel("Nationalité (pays)").fill("Maroc");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.goBack();
  await page.goto("/onboarding");
  await page.getByRole("link", { name: "Léa MOREAU" }).click();
  await permit.getByRole("button", { name: "Marquer fait" }).click();
  await expect(page.getByText("Titre de séjour manquante ou non validée")).toBeVisible();
  await expect(permit).not.toContainText("Fait le");
  // Retour en France (le reste du parcours dépend d'un dossier complet) : l'étape peut être clôturée.
  await page.goto("/dossiers");
  await page.getByRole("link", { name: "Léa MOREAU" }).click();
  await page.getByRole("tab", { name: /Nationalité/ }).click();
  await page.getByLabel("Nationalité (pays)").fill("France");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.goto("/onboarding");
  await page.getByRole("link", { name: "Léa MOREAU" }).click();
  await permit.getByRole("button", { name: "Marquer fait" }).click();
  await expect(permit).toContainText("Fait le");

  // Le manager voit son nouvel arrivant et clôture ses étapes, sans accès à la configuration.
  await signIn(page, "jessica.vasseur@celaneo.test");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("d’onboarding à traiter");
  await page.goto("/onboarding");
  await expect(page.getByRole("link", { name: "Configurer la checklist" })).toHaveCount(0);
  await page.getByRole("link", { name: "Léa MOREAU" }).click();
  const welcome = page.getByRole("row", { name: /Accueillir et présenter l’équipe/ });
  await welcome.getByRole("button", { name: "Marquer fait" }).click();
  await expect(welcome).toContainText("Fait le");
  await expect(page.getByRole("row", { name: /Recevoir le RIB/ }).getByRole("button")).toHaveCount(0);

  // La salariée clôture ses propres étapes seulement.
  await signIn(page, "lea.moreau@celaneo.test");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("de votre onboarding à faire");
  await page.goto("/mon-onboarding");
  const rib = page.getByRole("row", { name: /Recevoir le RIB/ });
  await rib.getByRole("button", { name: "Marquer fait" }).click();
  await expect(rib).toContainText("Fait le");
  await expect(page.getByRole("row", { name: /Remettre le matériel/ }).getByRole("button")).toHaveCount(0);

  // Tableau de suivi RH et configuration de la checklist.
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/onboarding");
  await expect(page.getByRole("row", { name: /Léa MOREAU/ })).toContainText("3/15 (20 %)");
  await page.getByRole("link", { name: "Configurer la checklist" }).click();
  await page.getByLabel("Intitulé de l’étape 1", { exact: true }).fill("Envoyer l’invitation et le livret d’accueil");
  await page.getByRole("button", { name: "Enregistrer la checklist" }).click();
  await expect(page.getByText("Enregistré.")).toBeVisible();

  // Un commercial n'a pas accès au suivi.
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/refuse/);
});
