import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("sourcing avancé : tags à niveaux, lien candidat, CV CELANEO et matching", async ({ page, browser }) => {
  await signIn(page, "selim.bouaila@celaneo.test");

  // Un candidat avec des tags à niveaux, retrouvé par tag et niveau.
  await page.goto("/candidats");
  await page.getByRole("button", { name: "Ajouter un candidat" }).click();
  await page.getByLabel("Prénom").fill("Lina");
  await page.getByLabel("Nom", { exact: true }).fill("Sourcing");
  await page.getByLabel("Titre").fill("Développeuse Java");
  await page.getByLabel("Email").fill("lina@sourcing.test");
  await page.getByLabel("Compétences").fill("Java:confirme, Spring:debutant");
  await page.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("row", { name: /Lina SOURCING/ })).toBeVisible();

  await page.goto("/candidats?tag=java&level=3");
  await expect(page.getByRole("row", { name: /Lina/i })).toBeVisible();
  await page.goto("/candidats?tag=spring&level=3");
  await expect(page.getByRole("row", { name: /Lina/i })).toHaveCount(0);

  // Lien à usage unique : le candidat complète son profil sans session.
  await page.goto("/candidats?tag=java");
  await page.getByRole("link", { name: /Lina/i }).click();
  await page.getByRole("tab", { name: "Lien candidat" }).click();
  await page.getByRole("button", { name: "Générer un lien candidat" }).click();
  const link = (await page.getByTestId("candidate-link").getAttribute("href"))!;
  const candidateUrl = page.url().split("?")[0];

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(link);
  await visitor.getByLabel("Ville").fill("Nantes");
  await visitor.getByLabel("Présentation").fill("Développeuse backend.");
  await visitor.getByLabel("Compétences").fill("Java:expert, Spring:confirme, Kafka");
  await visitor.getByRole("button", { name: "Envoyer mon profil" }).click();
  await expect(visitor.getByRole("heading", { name: "Merci" })).toBeVisible();
  await visitor.goto(link);
  await expect(visitor.getByText("Ce lien a déjà été utilisé.")).toBeVisible();
  await visitor.close();

  // Dossier de compétences au format CELANEO.
  await page.goto(candidateUrl);
  await expect(page.getByText("Kafka · Intermédiaire")).toBeVisible();
  await page.goto(`/cv/${candidateUrl.split("/").pop()}`);
  await expect(page.getByRole("heading", { name: "Dossier de compétences" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /L\.S\. · Développeuse Java/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Expert Java/ })).toBeVisible();

  // Matching sur la fiche besoin, avec score explicable.
  await page.goto("/besoins");
  await page.getByRole("button", { name: "Nouveau besoin" }).click();
  await page.getByLabel("Intitulé").fill("Architecte Kafka");
  await page.getByLabel("Société et contact").selectOption({ label: "Banque Arcadia · Claire MORVAN" });
  await page.getByLabel("Reçu le").fill("2026-11-09T09:00");
  await page.getByLabel("TJM visé (€ HT)").fill("650");
  await page.getByRole("button", { name: "Créer le besoin" }).click();
  await expect(page.getByRole("heading", { name: "Architecte Kafka" })).toBeVisible();
  await page.getByRole("tab", { name: /Tags et matching/ }).click();
  await page.getByLabel("Tag requis").fill("Java");
  await page.getByLabel("Niveau minimum").selectOption({ label: "Confirmé" });
  await page.getByRole("button", { name: "Ajouter le tag" }).click();
  await expect(page.getByText("Java · Confirmé minimum")).toBeVisible();
  await page.getByLabel("Tag requis").fill("Kafka");
  await page.getByLabel("Niveau minimum").selectOption({ label: "Confirmé" });
  await page.getByRole("button", { name: "Ajouter le tag" }).click();
  await expect(page.getByText("Kafka · Confirmé minimum")).toBeVisible();
  const match = page.getByRole("row", { name: /Lina SOURCING/ });
  await expect(match).toContainText("8.3");
  await expect(match).toContainText("Kafka : Intermédiaire, insuffisant (requis Confirmé)");
  await expect(match).toContainText("Java : Expert (requis Confirmé)");
});
