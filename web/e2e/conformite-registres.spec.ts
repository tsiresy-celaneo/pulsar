import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV tient les registres, exporte en CSV et répond à une mise en demeure, un commercial est refusé", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/conformite/registres");
  await expect(page.getByRole("heading", { name: "Registres" })).toBeVisible();
  await expect(page.getByRole("row", { name: /Léa MOREAU/ })).toBeVisible();
  const csv = await page.request.get("/api/conformite/registres/personnel");
  expect(csv.status()).toBe(200);
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(await csv.text()).toContain("Léa MOREAU;Développeuse Java");

  await page.getByRole("link", { name: "Registre des accidents du travail" }).click();
  await page.getByRole("button", { name: "Déclarer un accident" }).click();
  await page.getByLabel("Salarié").selectOption({ label: "Léa MOREAU" });
  await page.getByLabel("Date de l’accident").fill("2026-11-02");
  await page.getByLabel("Lieu").fill("Chez le client, Lyon");
  await page.getByLabel("Jours d’arrêt (0 = bénin)").fill("3");
  await page.getByLabel("Circonstances *").fill("Chute dans l’escalier");
  await page.getByRole("button", { name: "Inscrire l’accident" }).click();
  await expect(page.getByRole("row", { name: /Chez le client, Lyon.*Non déclaré, délai dépassé/ })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("Accident du travail non déclaré");

  await page.goto("/conformite/registres?registre=mises-en-demeure");
  await page.getByLabel("Autorité").selectOption({ label: "URSSAF" });
  await page.getByLabel("Reçue le").fill("2026-10-20");
  await page.getByLabel("Objet").fill("Cotisations du T2");
  await page.getByLabel("Réponse avant le").fill("2026-11-05");
  await page.getByRole("button", { name: "Inscrire la mise en demeure" }).click();
  await expect(page.getByRole("row", { name: /Cotisations du T2.*En retard/ })).toBeVisible();
  await page.getByLabel(/^Réponse apportée/).fill("Régularisation payée le 9 novembre");
  await page.getByRole("button", { name: "Clôturer avec la réponse" }).click();
  await expect(page.getByRole("row", { name: /Cotisations du T2.*Répondue/ })).toBeVisible();

  await signIn(page, "selim.bouaila@celaneo.test");
  expect((await page.request.get("/api/conformite/registres/personnel")).status()).toBe(404);
  await page.goto("/conformite/registres");
  await expect(page).toHaveURL(/\/refuse/);
});
