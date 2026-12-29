import { expect, type Page } from "@playwright/test";
import { Secret, TOTP } from "otpauth";

const PASSWORD = "Pulsar-Demo-2026!";
const secrets = new Map<string, string>();

const code = (secret: string) => new TOTP({ secret: Secret.fromBase32(secret) }).generate();

/** Connexion réelle ; au premier passage, active la double authentification. */
export async function signIn(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/connexion");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();

  const known = secrets.get(email);
  if (known) {
    await page.getByLabel("Code").fill(code(known));
    await page.getByRole("button", { name: "Vérifier" }).click();
  } else {
    await expect(page).toHaveURL(/\/activation/);
    await page.getByLabel("Mot de passe").fill(PASSWORD);
    await page.getByRole("button", { name: "Continuer" }).click();
    const secret = (await page.getByTestId("totp-secret").textContent())!;
    secrets.set(email, secret);
    await page.getByLabel("Code").fill(code(secret));
    await page.getByRole("button", { name: "Activer" }).click();
    await page.getByLabel("J’ai conservé mes codes").check();
    await page.getByRole("button", { name: "Terminer" }).click();
  }
  await expect(page).toHaveURL(/\/$/);
}

/** Déplie un groupe du menu latéral (les groupes sont repliés tant qu'on n'y est pas). */
export async function openNavGroup(page: Page, group: string) {
  const button = page.getByRole("navigation", { name: "Navigation" }).getByRole("button", { name: group, exact: true });
  if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
}
