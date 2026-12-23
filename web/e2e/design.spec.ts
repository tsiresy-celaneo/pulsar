import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

/** Composants partagés de la maquette : onglets d'adresse, panneau latéral, confirmation. */

test("les onglets d’une fiche suivent l’adresse et se pilotent au clavier", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/contrats/1?onglet=avenants");
  await expect(page.getByRole("tab", { name: /Avenants/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("Avenant");

  // Valeur inconnue : retombe sur le premier onglet.
  await page.goto("/contrats/1?onglet=nimporte");
  await expect(page.getByRole("tab", { name: "Conditions" })).toHaveAttribute("aria-selected", "true");

  // Flèche droite : onglet suivant, adresse mise à jour, focus déplacé.
  await page.getByRole("tab", { name: "Conditions" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: /Avenants/ })).toBeFocused();
  await expect(page).toHaveURL(/onglet=avenants/);
  await page.keyboard.press("Home");
  await expect(page).not.toHaveURL(/onglet=/);
  await expect(page.getByRole("tab", { name: "Conditions" })).toHaveAttribute("aria-selected", "true");

  // Un seul onglet est dans l'ordre de tabulation.
  await expect(page.getByRole("tab", { selected: false }).first()).toHaveAttribute("tabindex", "-1");
});

test("le panneau latéral piège le focus, se ferme avec Échap et rend le focus au bouton", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/societes/1");
  const open = page.getByRole("button", { name: "Nouveau contact" });
  await open.click();
  const drawer = page.getByRole("dialog", { name: "Nouveau contact" });
  await expect(drawer).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(open).toBeFocused();
});

test("une action qui engage demande une confirmation dans un calque, Annuler n’exécute rien", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/utilisateurs");
  const row = page.getByRole("row", { name: /Karim/i });
  const dialog = page.getByRole("alertdialog");
  await row.getByRole("button", { name: "Désactiver" }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await row.getByRole("button", { name: "Désactiver" }).click();
  await dialog.getByRole("button", { name: "Annuler" }).click();
  await expect(dialog).toBeHidden();
  await expect(row).toContainText("Actif");
});
