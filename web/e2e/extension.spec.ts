import { expect, test } from "@playwright/test";
import { openNavGroup, signIn } from "./helpers";

const EXT = "chrome-extension://dgojefjheahmlpgjdahjkakgbpkmdjma";

test("un commercial génère un jeton d’extension, l’utilise, puis le révoque", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await openNavGroup(page, "Mon espace");
  await page.getByRole("link", { name: "Extension Chrome" }).click();
  await expect(page.getByRole("heading", { name: "Extension Chrome" })).toBeVisible();
  await expect(page.getByText("Aucun jeton.")).toBeVisible();

  await page.getByLabel("Nom du jeton").fill("Chrome du portable");
  await page.getByLabel("Validité").selectOption("7");
  await page.getByRole("button", { name: "Générer un jeton" }).click();
  const shown = page.getByTestId("extension-token");
  await expect(shown).toHaveText(/^pxt_[A-Za-z0-9_-]{43}$/);
  const token = (await shown.textContent())!;
  await expect(page.getByRole("row", { name: /Chrome du portable/ })).toContainText("Actif");

  // Le jeton ouvre l'API de l'extension, depuis l'origine de l'extension seulement.
  const headers = { authorization: `Bearer ${token}`, origin: EXT };
  const ok = await page.request.get("/api/extension/ping", { headers });
  expect(ok.status()).toBe(200);
  expect(await ok.json()).toMatchObject({ ok: true, can: { lead: true, candidat: true } });
  expect((await page.request.get("/api/extension/ping", { headers: { ...headers, origin: "https://evil.test" } })).status()).toBe(403);
  const lead = await page.request.post("/api/extension/lead", { headers, data: { firstName: "Jean", lastName: "Dupont", companyName: "Acme e2e", profileUrl: "https://www.linkedin.com/in/jean-dupont-e2e" } });
  expect(lead.status()).toBe(201);
  expect((await (await page.request.post("/api/extension/lead", { headers, data: { firstName: "Jean", lastName: "Dupont", companyName: "Acme e2e", profileUrl: "https://linkedin.com/in/jean-dupont-e2e/" } })).json()).duplicate).toBe("profil");

  // Le jeton n'apparaît plus après rechargement ; le lead est dans la liste avec sa source.
  await page.reload();
  await expect(page.getByTestId("extension-token")).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Chrome du portable/ })).not.toContainText("Jamais");
  await page.goto("/leads");
  await expect(page.getByRole("row", { name: /Jean DUPONT/ })).toContainText("Extension Chrome");

  await page.goto("/mon-compte/extension");
  await page.getByRole("button", { name: "Révoquer Chrome du portable" }).click();
  await page.getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByRole("row", { name: /Chrome du portable/ })).toContainText("Révoqué");
  const refused = await page.request.get("/api/extension/ping", { headers });
  expect([refused.status(), (await refused.json()).code]).toEqual([401, "revoque"]);
});

test("un salarié n’a pas accès à l’écran du jeton", async ({ page }) => {
  await signIn(page, "lea.moreau@celaneo.test");
  await page.goto("/mon-compte/extension");
  await expect(page.getByRole("heading", { name: "Cette page n’est pas dans votre périmètre" })).toBeVisible();
});
