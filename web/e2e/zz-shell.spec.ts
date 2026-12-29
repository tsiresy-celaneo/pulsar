import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

/** Coque de l'application : recherche Ctrl K, thème, groupes repliables, barre latérale repliable, fil d'Ariane. */

test("Ctrl K ouvre la recherche de pages, limitée aux droits, et Entrée y va", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Rechercher une page" });
  await expect(search).toBeFocused();
  await search.fill("utilisateurs");
  await expect(page.getByText("Aucune page ne correspond")).toBeVisible();
  await search.fill("besoins");
  await expect(page.getByRole("option", { name: /Besoins ESN/ })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/besoins$/);
  await expect(page.getByRole("navigation", { name: "Fil d’Ariane" })).toContainText("Accueil");
  await expect(page.getByRole("navigation", { name: "Fil d’Ariane" }).getByText("Besoins ESN")).toHaveAttribute("aria-current", "page");
});

test("le thème sombre se choisit à la main et reste après rechargement", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.getByRole("button", { name: "Passer en mode sombre" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Passer en mode clair" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("les groupes du menu se replient, l’état est mémorisé, la barre latérale se replie en rail", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  const nav = page.getByRole("navigation", { name: "Navigation" });
  const commercial = nav.getByRole("button", { name: "Commercial", exact: true });
  await expect(commercial).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link", { name: "Besoins ESN" })).toBeHidden();
  await commercial.click();
  await expect(nav.getByRole("link", { name: "Besoins ESN" })).toBeVisible();
  await page.reload();
  await expect(commercial).toHaveAttribute("aria-expanded", "true");

  // Le groupe de la page affichée est ouvert.
  await nav.getByRole("link", { name: "Besoins ESN" }).click();
  await expect(page).toHaveURL(/\/besoins$/);
  await expect(commercial).toHaveAttribute("aria-expanded", "true");

  await page.getByRole("button", { name: "Replier la barre latérale" }).click();
  await expect(page.locator("#barre-laterale")).toHaveCSS("width", "76px");
  await page.reload();
  await expect(page.getByRole("button", { name: "Déplier la barre latérale" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Besoins ESN" })).toBeVisible();
  await page.getByRole("button", { name: "Déplier la barre latérale" }).click();
});
