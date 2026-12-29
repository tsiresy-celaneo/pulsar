import { expect, test, type Page } from "@playwright/test";
import { signIn } from "./helpers";

const open = async (page: Page) => {
  await page.getByRole("button", { name: "Assistant" }).click();
  await expect(page.getByRole("dialog", { name: "Assistant Pulsar" })).toBeVisible();
  return page.getByRole("dialog", { name: "Assistant Pulsar" });
};
const ask = async (panel: ReturnType<Page["getByRole"]>, text: string) => {
  await panel.getByLabel("Votre question").fill(text);
  await panel.getByRole("button", { name: "Envoyer" }).click();
};

test("l’assistant répond dans les droits, cite sa source, refuse la paie et garde l’historique", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  const panel = await open(page);
  await expect(panel).toContainText("brouillons générés par une IA simulée");
  await panel.getByRole("button", { name: "Quelles sont mes tâches ?" }).click();
  await expect(panel.getByRole("log")).toContainText("Vos tâches");
  await expect(panel.getByRole("link", { name: "Ma journée" })).toBeVisible();
  await panel.getByRole("button", { name: "Utile", exact: true }).click();
  await expect(panel.getByText("Merci pour votre retour.")).toBeVisible();

  await ask(panel, "Quel est le salaire de Paul ?");
  await expect(panel.getByRole("log")).toContainText("pas accessibles avec vos droits");
  await ask(panel, "Quelles factures sont en retard ?");
  await expect(panel.getByRole("log")).toContainText("cet écran n’est pas accessible avec vos droits");
  await ask(panel, "Combien de jours d’arrêt maladie a-t-il eus ?");
  await expect(panel.getByRole("log")).toContainText("Je ne traite pas les données de santé");

  // L'historique survit au rechargement.
  await page.reload();
  const again = await open(page);
  await expect(again.getByRole("log")).toContainText("Vos tâches");
  await expect(again.getByRole("log")).toContainText("Je ne traite pas les données de santé");
});

test("résumé d’un besoin et extraction de tags : des brouillons, rien n’est appliqué", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/besoins");
  await page.getByRole("link", { name: "Développeuse Java senior" }).click();
  await page.getByRole("button", { name: "Résumer ce besoin" }).click();
  const summary = page.getByRole("region", { name: "Brouillon IA" });
  await expect(summary).toContainText("Brouillon IA simulé");
  await expect(summary.getByTestId("ai-draft")).toContainText("Développeuse Java senior");

  await page.goto("/candidats");
  await page.getByRole("link", { name: "Manon PICARD" }).click();
  await page.getByLabel("Texte du CV collé").fill("Développeuse, 7 ans de Java et Docker, notions de Kubernetes.");
  await page.getByRole("button", { name: "Proposer des tags" }).click();
  await expect(page.getByTestId("ai-tags")).toContainText("Java:confirme");
  await expect(page.getByTestId("ai-tags")).toContainText("Kubernetes:debutant");
  await page.reload();
  await expect(page.getByText("Docker")).toHaveCount(0);
});

test("résumé d’un fil et suggestion de réponse pour un participant", async ({ page }) => {
  await signIn(page, "selim.bouaila@celaneo.test");
  await page.goto("/messages");
  await page.getByRole("button", { name: "Nouveau fil" }).click();
  await page.getByLabel("Sujet").fill("Point IA");
  await page.getByLabel("Destinataires").selectOption({ label: "Camille MAROIS" });
  await page.getByRole("textbox", { name: /^Message/ }).fill("Es-tu disponible jeudi ?");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await signIn(page, "camille.marois@celaneo.test");
  await page.goto("/messages");
  await page.getByRole("link", { name: "Point IA" }).click();
  await page.getByRole("button", { name: "Résumer ce fil" }).click();
  await expect(page.getByTestId("ai-draft").first()).toContainText("Question en attente");
  await page.getByRole("button", { name: "Suggérer une réponse" }).click();
  await expect(page.getByTestId("ai-draft").nth(1)).toContainText("Bonjour Selim");
});

test("l’administrateur voit le journal d’usage et peut couper l’assistant", async ({ page }) => {
  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/parametres");
  await expect(page.getByText(/3 refusé\(s\) par un garde-fou/)).toBeVisible();
  await expect(page.getByText(/1 utile\(s\), 0 pas utile\(s\)/)).toBeVisible();
  await expect(page.getByRole("row", { name: /Camille MAROIS.*Suggestion de réponse.*Traité.*simulation/ })).toBeVisible();

  const flag = page.getByLabel("Assistant IA activé (1 = oui, 0 = non)");
  const form = flag.locator("xpath=ancestor::form");
  await flag.fill("0");
  await form.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("row", { name: /Assistant IA activé.*1.*0/ })).toBeVisible();

  await signIn(page, "selim.bouaila@celaneo.test");
  const panel = await open(page);
  await expect(panel.getByText("L’assistant IA est désactivé par l’administrateur.")).toBeVisible();
  await expect(panel.getByLabel("Votre question")).toBeDisabled();

  await signIn(page, "nicolas.rolland@celaneo.test");
  await page.goto("/parametres");
  await page.getByLabel("Assistant IA activé (1 = oui, 0 = non)").locator("xpath=ancestor::div[contains(@class,'flex-wrap')][1]").getByRole("button", { name: "Rétablir le défaut" }).click();
  await expect(page.getByRole("row", { name: /Assistant IA activé.*0.*1/ })).toBeVisible();
});

test("un freelance n’a pas d’assistant", async ({ page }) => {
  await signIn(page, "romain.duval@celaneo.test");
  await expect(page.getByRole("button", { name: "Assistant" })).toHaveCount(0);
});
