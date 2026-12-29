import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("la RH organise le CSE et dépose un compte rendu, l’élu lit sans écrire, les autres sont refusés", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/cse");
  await expect(page.getByRole("heading", { name: "Espace CSE" })).toBeVisible();

  const plan = async (date: string, place: string, agenda: string) => {
    await page.getByRole("button", { name: "Planifier une réunion" }).click();
    await page.getByLabel("Date de la réunion").fill(date);
    await page.getByLabel("Lieu").fill(place);
    await page.getByLabel("Ordre du jour *").fill(agenda);
    await page.getByRole("button", { name: "Planifier la réunion" }).click();
  };
  await plan("2026-11-20", "Salle Seine", "Consultation sur les orientations stratégiques");
  await expect(page.getByRole("row", { name: /Salle Seine.*À venir/ })).toBeVisible();
  await plan("2026-11-10", "Salle Loire", "Bilan des titres-restaurant");
  await expect(page.getByRole("row", { name: /Salle Loire.*Compte rendu à déposer/ })).toBeVisible();

  await page.getByLabel("Réunion", { exact: true }).selectOption({ label: "10 nov. 2026 · Salle Loire" });
  await page.getByLabel("Fichier").setInputFiles("e2e/piece.pdf");
  await page.getByRole("button", { name: "Déposer le compte rendu" }).click();
  const row = page.getByRole("row", { name: /Salle Loire.*Compte rendu déposé/ });
  await expect(row).toBeVisible();
  const href = await row.getByRole("link", { name: "piece.pdf" }).getAttribute("href");
  expect((await page.request.get(href!)).status()).toBe(200);

  await signIn(page, "hugo.perrin@celaneo.test");
  await page.goto("/");
  await expect(page.getByRole("list", { name: "Mes tâches" })).toContainText("Réunion du CSE le 2026-11-20");
  await page.goto("/cse");
  await expect(page.getByRole("row", { name: /Salle Seine/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Planifier une réunion" })).toHaveCount(0);
  expect((await page.request.get(href!)).status()).toBe(200);
  expect((await page.request.get("/api/conformite/pv/1")).status()).toBe(404);
  await page.goto("/conformite/effectif");
  await expect(page).toHaveURL(/\/refuse/);

  for (const email of ["lea.moreau@celaneo.test", "selim.bouaila@celaneo.test"]) {
    await signIn(page, email);
    expect((await page.request.get(href!)).status()).toBe(404);
    await page.goto("/cse");
    await expect(page).toHaveURL(/\/refuse/);
  }
});
