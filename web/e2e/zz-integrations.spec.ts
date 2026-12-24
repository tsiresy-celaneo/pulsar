import { expect, test } from "@playwright/test";
import { createHmac } from "node:crypto";
import { signIn } from "./helpers";

const SECRET = "e2e-webhook-secret";
const hmac = (body: string) => createHmac("sha256", SECRET).update(body).digest("hex");

test("l’administrateur voit les connecteurs simulés, teste une connexion, coupe un connecteur et reçoit un webhook signé", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/integrations");
  await expect(page.getByRole("heading", { name: "Intégrations", exact: true })).toBeVisible();

  // Neuf connecteurs, tous simulés par défaut, sans jamais montrer de clé.
  const row = (name: string) => page.getByRole("row", { name: new RegExp(`^${name}`) });
  for (const name of ["PayFit", "Pennylane", "Gmail", "Aircall", "Read AI", "Lemlist", "Zoho Sign", "INSEE", "Resend"]) {
    await expect(row(name)).toContainText("Simulé");
    await expect(row(name)).toContainText("Sans objet");
  }
  await expect(page.locator("body")).not.toContainText("API_KEY=");

  // Test de connexion : sonde simulée OK, puis ligne dans le journal des appels.
  await row("INSEE").getByRole("button", { name: "Tester la connexion" }).click();
  await expect(row("INSEE").getByRole("status")).toContainText("Enregistré");
  await page.reload();
  await expect(page.getByRole("row", { name: /INSEE \(Sirene\).*ping.*Simulé.*OK/ }).first()).toBeVisible();
  await expect(row("INSEE")).toContainText("ping");

  // Interrupteur : désactivé, un appel est refusé et lisible, puis réactivé.
  await row("Pennylane").getByRole("button", { name: "Désactiver" }).click();
  await expect(row("Pennylane")).toContainText("Désactivé");
  await row("Pennylane").getByRole("button", { name: "Tester la connexion" }).click();
  await expect(row("Pennylane").getByRole("alert")).toContainText("désactivé par un administrateur");
  await row("Pennylane").getByRole("button", { name: "Activer" }).click();
  await expect(row("Pennylane")).toContainText("Actif");

  // Webhook entrant signé : accepté une fois, rejeu ignoré, signature fausse refusée.
  const body = JSON.stringify({ id: "evt-e2e-1", type: "request.completed", data: {} });
  const post = (signature: string) => page.request.post("/api/webhooks/zohosign", { data: body, headers: { "content-type": "application/json", "x-signature": signature } });
  expect((await post("0".repeat(64))).status()).toBe(401);
  expect(await (await post(hmac(body))).json()).toEqual({ ok: true, duplicate: false });
  expect(await (await post(hmac(body))).json()).toEqual({ ok: true, duplicate: true });
  expect((await page.request.post("/api/webhooks/gmail", { data: body, headers: { "x-signature": hmac(body) } })).status()).toBe(503);
  await page.reload();
  await expect(page.getByRole("row", { name: /Zoho Sign.*request\.completed.*evt-e2e-1/ })).toHaveCount(1);
});

test("un commercial n’accède pas à l’écran des intégrations", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/integrations");
  await expect(page).toHaveURL(/\/refuse/);
  await expect(page.getByRole("link", { name: "Intégrations" })).toHaveCount(0);
});

test("l’ADV envoie un contrat en signature puis relève son état signé", async ({ page }) => {
  await signIn(page, "isabelle.marchal@celaneo.test");
  await page.goto("/contrats/1?onglet=signature");
  await page.getByLabel("Nom du signataire").fill("Claire Morvan");
  await page.getByLabel("Email du signataire").fill("claire.morvan@arcadia.test");
  await page.getByRole("button", { name: "Envoyer en signature" }).click();
  const request = page.getByRole("row", { name: /Contrat de mission CM-2026-0001/ });
  await expect(request).toContainText("Envoyé");
  await expect(request).toContainText(/ZS-/);
  await request.getByRole("button", { name: "Actualiser le statut" }).click();
  await expect(request).toContainText("Signé");
  // Une demande en cours ou terminée n'est pas doublée tant qu'elle est ouverte ; une signée peut être redemandée plus tard.
  await expect(page.getByRole("tab", { name: /Signature électronique/ })).toContainText("1");
});

test("un commercial importe le journal Aircall, ajoute la liste à Lemlist, lit les mails Gmail et dépose un compte rendu Read AI", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/prospection");
  await page.getByRole("link", { name: /DSI pharma/ }).first().click();
  await page.getByRole("button", { name: "Importer les appels Aircall" }).click();
  await expect(page.getByText("Enregistré.").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("row", { name: /Nadia KHELIF.*Sortant/ }).first()).toBeVisible();
  await expect(page.getByRole("row", { name: /Bruno TESSIER.*Sortant/ }).first()).toBeVisible();

  await page.getByLabel("Séquence Lemlist").selectOption({ label: "Prospection DSI" });
  await page.getByRole("button", { name: "Ajouter la liste à la séquence" }).click();
  await page.reload();
  await expect(page.getByRole("row", { name: /Prospection DSI.*1.*1/ })).toBeVisible();

  // Mails liés (Gmail simulé) sur une société qui a un contact avec email, puis compte rendu Read AI.
  await page.goto("/societes");
  await page.getByRole("link", { name: "Groupe Hélios" }).click();
  await page.getByRole("tab", { name: /Mails liés/ }).click();
  await expect(page.getByText("Message simulé, aucun contenu réel.").first()).toBeVisible();
  await page.getByRole("tab", { name: /Comptes rendus/ }).click();
  await page.getByLabel("Référence de la réunion Read AI").fill("RAI-E2E-1");
  await page.getByRole("button", { name: "Déposer le compte rendu" }).click();
  await expect(page.getByRole("heading", { name: /Réunion RAI-E2E-1/ })).toBeVisible();
});
