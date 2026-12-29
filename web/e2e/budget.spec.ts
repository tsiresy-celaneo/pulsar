import { expect, test } from "@playwright/test";
import { openNavGroup, signIn } from "./helpers";

test("l’administrateur saisit charges et budget, lit les écarts et alertes, exporte en CSV", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await openNavGroup(page, "Pilotage");
  await page.getByRole("navigation", { name: "Navigation" }).getByRole("link", { name: "Résultat et budget" }).click();
  await expect(page.getByRole("heading", { name: "Résultat et budget", level: 1 })).toBeVisible();
  await expect(page.getByRole("table").first().getByRole("row", { name: /CA ESN/ })).toBeVisible();
  await expect(page.getByText("Aucun budget saisi pour 2026")).toBeVisible();

  // Charge fixe saisie : elle apparaît dans la liste.
  await page.getByLabel("Intitulé").fill("Loyer siège");
  await page.getByLabel("Montant mensuel (€ HT)").fill("2000");
  await page.getByLabel("Premier mois").fill("2026-01");
  await page.getByRole("button", { name: "Ajouter la charge" }).click();
  await expect(page.getByText("Loyer siège")).toBeVisible();

  // Budget refusé puis accepté.
  await page.getByLabel(/^Frais, /).first().fill("abc");
  await page.getByRole("button", { name: "Enregistrer le budget" }).click();
  await expect(page.getByText(/un montant positif en euros est attendu/)).toBeVisible();
  await page.getByLabel(/^Frais, /).first().fill("0");

  // Les missions de démonstration facturent octobre : budget de CA trop haut, charges fixes trop basses.
  await page.getByLabel(/^CA ESN, .*oct/i).fill("50000");
  await page.getByLabel(/^Charges fixes, .*oct/i).fill("500");
  await page.getByRole("button", { name: "Enregistrer le budget" }).click();
  await expect(page.getByText("Enregistré.").first()).toBeVisible();

  const alerts = page.getByRole("list", { name: "Alertes" });
  await expect(alerts.getByText("Sous-réalisation").first()).toBeVisible();
  await expect(alerts.getByText("Dépassement").first()).toBeVisible();
  await expect(page.getByRole("table", { name: "Budget contre réalisé" }).getByRole("row", { name: /CA ESN.*Sous-réalisation/ })).toBeVisible();

  const csv = await page.request.get(await page.getByRole("link", { name: "Exporter en CSV" }).getAttribute("href") as string);
  expect(csv.status()).toBe(200);
  const body = await csv.text();
  expect(body).toContain("Compte de résultat 2026");
  expect(body).toContain("Budget contre réalisé");
  expect(body).toContain("Sous-réalisation");
});

test("un commercial est refusé sur l’écran et sur l’export", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/resultat-budget");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
  expect((await page.request.get("/api/budget")).status()).toBe(404);
});
