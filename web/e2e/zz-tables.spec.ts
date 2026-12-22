import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("tableau long : pagination, filtre et tri accessibles", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/audit");
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(10);
  await expect(page.getByText(/Page 1 sur \d+/)).toBeVisible();
  await page.getByRole("button", { name: "Suivant" }).click();
  await expect(page.getByText(/Page 2 sur/)).toBeVisible();

  await page.getByLabel("Filtrer le tableau").fill("reset_totp");
  await expect(page.getByRole("status")).toContainText("sur");
  expect(await rows.count()).toBeLessThanOrEqual(10);
  await page.getByLabel("Filtrer le tableau").fill("zzzzzz");
  await expect(page.getByText("Aucun résultat")).toBeVisible();
  await page.getByLabel("Filtrer le tableau").fill("");

  const header = page.getByRole("columnheader", { name: /Action/ });
  await page.getByRole("columnheader", { name: "Action" }).getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  const first = (await rows.first().locator("td").nth(2).textContent())!;
  await page.getByRole("columnheader", { name: "Action" }).getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "descending");
  expect(first <= (await rows.first().locator("td").nth(2).textContent())!).toBe(true);
});

test("tableau court : pas de contrôles superflus", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/offres");
  await expect(page.getByLabel("Filtrer le tableau")).toHaveCount(0);
});
