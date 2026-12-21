import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV voit ses tâches et ses indicateurs, et agit depuis la liste", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await expect(page.getByRole("link", { name: /Contrats actifs/ })).toContainText("1");
  // Le parcours « facturation » a laissé un écart : 12 000 € lus pour 12 710 € attendus.
  const task = page.getByRole("list", { name: "Mes tâches" }).getByRole("listitem").filter({ hasText: "Écart de facturation" });
  await expect(task).toContainText("-710");
  await task.getByRole("link", { name: "Vérifier" }).click();
  await expect(page.getByRole("heading", { name: "Facturation" })).toBeVisible();
});
