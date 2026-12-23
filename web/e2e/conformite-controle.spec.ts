import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("l’ADV génère une archive de contrôle journalisée, la télécharge, un commercial est refusé", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/conformite/controle");
  await expect(page.getByRole("heading", { name: "Export contrôle" })).toBeVisible();

  for (const box of await page.getByRole("checkbox").all()) await box.uncheck();
  await page.getByLabel("Référence du courrier de contrôle").fill("Courrier URSSAF 2026-0042");
  await page.getByRole("button", { name: "Générer l’archive" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "au moins un" })).toBeVisible();

  // Après un refus, le formulaire est remis à zéro : la référence se ressaisit.
  await page.getByLabel("Référence du courrier de contrôle").fill("Courrier URSSAF 2026-0042");
  await page.getByLabel("Registre unique du personnel").check();
  await page.getByLabel("État DAS2 de l’année").check();
  await page.getByLabel("Pièces : documents réglementaires").check();
  await page.getByRole("button", { name: "Générer l’archive" }).click();
  const row = page.getByRole("row", { name: /Courrier URSSAF 2026-0042/ });
  await expect(row).toContainText("URSSAF");
  await expect(row).toContainText("Isabelle MARCHAL");

  const href = await row.getByRole("link", { name: /Télécharger/ }).getAttribute("href");
  const archive = await page.request.get(href!);
  expect(archive.status()).toBe(200);
  expect(archive.headers()["content-type"]).toBe("application/zip");
  const bytes = await archive.body();
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
  expect(bytes.includes(Buffer.from("registre-personnel.csv"))).toBe(true);
  expect(bytes.includes(Buffer.from("dictionnaire.csv"))).toBe(true);

  await signIn(page, "selim.bouaila@celaneo.test");
  expect((await page.request.get(href!)).status()).toBe(404);
  await page.goto("/conformite/controle");
  await expect(page).toHaveURL(/\/refuse/);

  // Le journal d’audit garde les traces de l’export et du téléchargement.
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/audit");
  await expect(page.getByRole("row", { name: /control_export/ }).first()).toBeVisible();
});
