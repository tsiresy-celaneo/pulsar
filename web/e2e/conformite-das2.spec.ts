import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV saisit des versements à des apporteurs, voit le seuil DAS2 et exporte l’état", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/conformite/das2");
  await expect(page.getByRole("heading", { name: "DAS2" })).toBeVisible();

  let saved = 0;
  const pay = async (name: string, amount: string, date: string) => {
    await page.getByRole("button", { name: "Saisir un versement" }).click();
    await page.getByLabel("Bénéficiaire").fill(name);
    await page.getByLabel("Nature").selectOption({ label: "Commission d’apport" });
    await page.getByLabel("Date du versement").fill(date);
    await page.getByLabel("Montant TTC (€)").fill(amount);
    await page.getByRole("button", { name: "Enregistrer le versement" }).click();
    // Le formulaire se remet à zéro à la fin de l’envoi : attendre la ligne avant de ressaisir.
    await expect(page.getByRole("row", { name: /Commission d’apport/ })).toHaveCount(++saved);
  };
  await pay("Cabinet Dupont", "700", "2026-03-10");
  await pay("Cabinet Dupont", "600,50", "2026-06-02");
  await pay("Marc Léger", "250", "2026-06-02");
  await expect(page.getByRole("row", { name: /Cabinet Dupont.*À déclarer/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Marc Léger.*Sous le seuil/ })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "1 bénéficiaire(s) à déclarer sur 2" })).toBeVisible();

  const csv = await page.request.get("/api/conformite/das2?annee=2026");
  expect(csv.status()).toBe(200);
  const body = await csv.text();
  expect(body).toContain("Cabinet Dupont;;0,00;1300,50;1300,50;Commission d’apport;Oui");
  expect(body).toContain("Marc Léger;;0,00;250,00;250,00;Commission d’apport;Non");

  await page.getByRole("button", { name: "Saisir un versement" }).click();
  await page.getByLabel("Bénéficiaire").fill("Marc Léger");
  await page.getByLabel("Date du versement").fill("2026-06-02");
  await page.getByLabel("Montant TTC (€)").fill("-3");
  await page.getByRole("button", { name: "Enregistrer le versement" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "montant" })).toBeVisible();

  await signIn(page, "selim.bouaila@celaneo.test");
  expect((await page.request.get("/api/conformite/das2")).status()).toBe(404);
});
