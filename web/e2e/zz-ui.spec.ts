import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openNavGroup, signIn } from "./helpers";

/** Audit UI/UX : accessibilité, débordement, erreurs console, sur chaque écran et chaque rôle. */
const WHO: Record<string, string[]> = {
  "nicolas.rolland@celaneo.test": ["/", "/societes", "/societes/1", "/besoins", "/besoins?vue=pipeline", "/besoins/1", "/besoins/1?onglet=candidats", "/besoins/1?onglet=matching", "/candidats/1?onglet=profil", "/candidats/1?onglet=lien", "/societes/1?onglet=fiche", "/contrats/1?onglet=avenants", "/candidats", "/contrats", "/contrats/1", "/cra?mois=2026-10", "/facturation", "/factures", "/paie?mois=2026-10", "/frais", "/conges", "/dossiers", "/fournisseurs", "/marges", "/statistiques", "/forecast", "/solution", "/offres", "/prospection", "/leads", "/ma-variable", "/plans-variable", "/incidents", "/materiel", "/echeances", "/utilisateurs", "/integrations", "/audit", "/emails", "/conformite/effectif", "/conformite/elections", "/conformite/registres", "/conformite/registres?registre=accidents", "/conformite/registres?registre=mises-en-demeure", "/conformite/das2", "/conformite/cloture", "/conformite/controle", "/cse", "/refuse"],
  "lea.moreau@celaneo.test": ["/", "/mon-cra?mois=2026-10", "/mes-conges", "/mes-frais", "/mon-dossier"],
  "hugo.perrin@celaneo.test": ["/", "/cse"],
  "romain.duval@celaneo.test": ["/", "/mon-releve?mois=2026-10", "/mes-bons"],
};
const out = process.env.UI_OUT ?? "test-results/ui";
const findings: Record<string, unknown>[] = [];

async function audit(page: Page, who: string, url: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  const errors: string[] = [];
  const onError = (m: { type(): string; text(): string }) => m.type() === "error" && errors.push(m.text());
  page.on("console", onError);
  const response = await page.goto(url);
  const row: Record<string, unknown> = { who: who.split("@")[0], url, width, status: response?.status() };
  row.overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  row.title = (await page.locator("h1").first().textContent().catch(() => null)) ?? "(aucun h1)";
  if (width === 1280) {
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    row.axe = result.violations.map((v) => `${v.id} (${v.impact}) ×${v.nodes.length}: ${v.nodes[0].target.join(" ")}`);
    mkdirSync(out, { recursive: true });
    await page.screenshot({ path: `${out}/${who.split(".")[0]}-${url.replace(/\W+/g, "_")}.png` });
  }
  row.console = errors;
  page.off("console", onError);
  findings.push(row);
}

for (const [who, urls] of Object.entries(WHO)) {
  test(`audit ${who}`, async ({ page }) => {
    test.setTimeout(240_000);
    await signIn(page, who);
    for (const url of urls) for (const width of [1280, 390]) await audit(page, who, url, width);
  });
}

test.afterAll(() => {
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}/findings.json`, JSON.stringify(findings, null, 1));
  expect(true).toBe(true);
});

test("mobile : le menu est replié puis s’ouvre, et le focus clavier est visible", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Sociétés" })).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByText("Administration", { exact: true })).toBeVisible();
  await openNavGroup(page, "Administration");
  await page.getByRole("link", { name: "Utilisateurs" }).click();
  await expect(page.getByRole("heading", { name: "Utilisateurs" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sociétés" })).toBeHidden();
  // Clavier : le premier champ reçoit le focus avec un contour visible.
  await page.goto("/connexion");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).boxShadow + getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toMatch(/^none ?none$/);
});
