import { expect, test } from "@playwright/test";
import { openNavGroup, signIn } from "./helpers";

test("chaque rôle ne voit que ses écrans", async ({ page }) => {
  await signIn(page, "lea.moreau@celaneo.test");
  await openNavGroup(page, "Mon espace");
  const nav = page.getByRole("navigation", { name: "Navigation" });
  await expect(nav.getByRole("link")).toHaveText(["Ma journée", "Messagerie", "Mon CRA", "Mes congés", "Mes frais", "Mon dossier", "Mon onboarding"]);
  await page.goto("/utilisateurs");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
});

test("un administrateur invite une personne, qui choisit son mot de passe, puis le désactive", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/utilisateurs");
  await page.getByRole("button", { name: "Nouveau compte" }).click();
  await page.getByLabel("Nom").fill("Paul TEST");
  await page.getByLabel("Email").fill("paul.test@celaneo.test");
  await page.getByLabel("Commercial", { exact: true }).check();
  await page.getByRole("button", { name: "Créer et inviter" }).click();
  const row = page.getByRole("row", { name: /Paul TEST/ });
  await expect(page.getByRole("status")).toHaveText("Enregistré.");
  await expect(row).toContainText("Invité");

  // La personne invitée ouvre son email, sans être connectée.
  const guest = await (await page.context().browser()!.newContext()).newPage();
  await guest.goto(new URL("/boite-simulee", page.url()).href);
  await guest.getByRole("article").filter({ hasText: "paul.test@celaneo.test" }).getByRole("link", { name: "Ouvrir le lien" }).click();
  await guest.getByLabel("Nouveau mot de passe").fill("Pulsar-Demo-2026!");
  await guest.getByLabel("Confirmation").fill("Pulsar-Demo-2026!");
  await guest.getByRole("button", { name: "Enregistrer" }).click();
  await expect(guest.getByRole("status")).toContainText("enregistré");
  // Première connexion : la double authentification est exigée.
  await signIn(guest, "paul.test@celaneo.test");
  await expect(guest.getByRole("heading", { name: "Bonjour Paul" })).toBeVisible();
  await page.reload();
  await expect(row).toContainText("Actif");
  await row.getByRole("button", { name: "Désactiver" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Confirmer" }).click();
  await expect(row).toContainText("Désactivé");
});
