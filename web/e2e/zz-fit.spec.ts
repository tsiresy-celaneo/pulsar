import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("aucun tableau ne défile horizontalement à 1280 px", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const url of ["/utilisateurs", "/besoins", "/cra?mois=2026-10", "/paie?mois=2026-10", "/fournisseurs", "/plans-variable", "/audit", "/integrations", "/marges", "/conformite/effectif", "/conformite/elections", "/conformite/registres", "/conformite/registres?registre=accidents", "/conformite/registres?registre=mises-en-demeure", "/conformite/das2", "/conformite/cloture", "/conformite/controle", "/cse"]) {
    await page.goto(url);
    for (const table of await page.locator('[data-slot="table-container"]').all()) {
      expect(await table.evaluate((e) => e.scrollWidth - e.clientWidth), url).toBeLessThanOrEqual(0);
    }
  }
});
