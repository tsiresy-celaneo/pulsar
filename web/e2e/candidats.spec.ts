import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("ajout d’un candidat, positionnement et avancement jusqu’au contrat", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/candidats");
  await page.getByRole("button", { name: "Ajouter un candidat" }).click();
  await page.getByLabel("Prénom").fill("manon");
  await page.getByLabel("Nom", { exact: true }).fill("picard");
  await page.getByLabel("Titre").fill("Développeuse Java");
  await page.getByLabel("Compétences").fill("Java, Spring");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("row", { name: /Manon PICARD/ })).toBeVisible();

  // Le besoin vient du parcours « besoins ».
  await page.goto("/besoins");
  await page.getByRole("link", { name: "Développeuse Java senior" }).click();
  await page.getByRole("tab", { name: /Candidats positionnés/ }).click();
  await page.getByLabel("Candidat", { exact: true }).selectOption({ label: "Manon PICARD · Développeuse Java" });
  await page.getByRole("button", { name: "Positionner" }).click();
  const row = page.getByRole("row", { name: /Manon PICARD/ });
  await expect(row).toContainText("Proposé");

  for (const status of ["Retenu", "Contrat signé"]) {
    await row.getByLabel("Statut de Manon PICARD").selectOption({ label: status });
    await row.getByRole("button", { name: "Valider" }).click();
    await expect(row.locator("td").nth(2)).toHaveText(status);
  }
});
