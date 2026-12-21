import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV exporte le récapitulatif et traite les rectificatifs", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/paie?mois=2026-10");
  // La correction du CRA d'octobre (parcours « CRA ») a créé des rectificatifs.
  const rectification = page.getByRole("row", { name: /Paie \(jours\)/ });
  await expect(rectification).toContainText("-1");
  await rectification.getByRole("button", { name: "Rectificatif fait" }).click();
  await expect(rectification).toHaveCount(0);

  const csv = await page.request.get("/api/paie?mois=2026-10");
  expect(await csv.text()).toContain("Léa MOREAU;19.5");

  const line = page.getByRole("row", { name: /Léa MOREAU.*19,5/ });
  await line.getByRole("button", { name: "Marquer saisi" }).click();
  await expect(line.getByText("Saisi", { exact: true })).toBeVisible();

  await signIn(page, "selim.bouaila@celaneo.test");
  expect((await page.request.get("/api/paie?mois=2026-10")).status()).toBe(404);
});
