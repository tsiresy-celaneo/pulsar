import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("import d’une liste, appels, puis contact créé dans le CRM", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/prospection");
  await page.getByRole("button", { name: "Importer une liste" }).click();
  await page.getByLabel("Nom de la liste").fill("DSI pharma");
  await page.getByLabel("Fichier CSV").setInputFiles("e2e/prospects.csv");
  await page.getByRole("button", { name: "Créer la liste et importer" }).click();
  const next = page.getByRole("region", { name: "Prochain appel" });
  await expect(next).toContainText("Nadia KHELIF");
  await next.getByLabel("Issue de l’appel").selectOption("rdv");
  await next.getByRole("button", { name: "Enregistrer l’issue" }).click();
  await expect(next).toContainText("Bruno TESSIER");
  await next.getByLabel("Issue de l’appel").selectOption("mauvais_numero");
  await next.getByRole("button", { name: "Enregistrer l’issue" }).click();
  await expect(page.getByText("Tous les prospects sont traités.")).toBeVisible();

  await page.goto("/societes");
  await expect(page.getByRole("link", { name: "Groupe Pharmavie" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Laboratoires Vianor" })).toHaveCount(0);
});
