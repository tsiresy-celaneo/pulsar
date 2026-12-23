import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { extractFromHtml, extractProfile, splitName, profileUrlOf } = require("../../extension/lib/extract.js");
const { normalizeBaseUrl, looksLikeToken } = require("../../extension/lib/config.js");
const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");

describe("extraction d'un profil (extension Chrome)", () => {
  it("lit un profil LinkedIn : nom, poste, société, ville, email et URL canonique sans suivi", () => {
    const p = extractFromHtml(fixture("linkedin-profile.html"), "https://www.linkedin.com/in/jean-pierre-martin-1234/?miniProfile=1");
    expect(p).toMatchObject({
      firstName: "Jean-Pierre", lastName: "MARTIN", jobTitle: "Directeur des systèmes d'information", company: "Acme Industries",
      city: "Lyon", email: "jp.martin@acme.test", profileUrl: "https://fr.linkedin.com/in/jean-pierre-martin-1234", source: "LinkedIn",
    });
  });
  it("préfère les données structurées JSON-LD d'une page quelconque et ignore un JSON-LD cassé", () => {
    const p = extractFromHtml(fixture("person-jsonld.html"), "https://cabinet-durand.test/equipe#claire");
    expect(p).toMatchObject({
      firstName: "Claire", lastName: "Durand", jobTitle: "Directrice conseil", company: "Cabinet Durand", city: "Nantes",
      email: "claire.durand@cabinet-durand.test", phone: "+33 2 40 00 00 00", profileUrl: "https://cabinet-durand.test/equipe", source: "cabinet-durand.test",
    });
  });
  it("reprend la sélection de texte comme note et y trouve email et téléphone", () => {
    const p = extractFromHtml(fixture("plain-page.html"), "https://exemple.test/contact?utm=x", "Marc Laurent, CTO. marc@exemple.test — 06 55 66 77 88");
    expect(p).toMatchObject({ email: "marc@exemple.test", phone: "06 55 66 77 88", note: "Marc Laurent, CTO. marc@exemple.test — 06 55 66 77 88" });
  });
  it("ne plante pas sur une page sans profil et rend des champs vides", () => {
    const p = extractFromHtml(fixture("plain-page.html"), "https://exemple.test/mentions");
    expect(p).toMatchObject({ firstName: "", lastName: "", company: "", city: "", email: "", phone: "", note: "" });
    expect(extractProfile(undefined)).toMatchObject({ firstName: "", profileUrl: "" });
  });
  it("tronque la note à 2000 caractères", () => {
    expect(extractFromHtml(fixture("plain-page.html"), "https://x.test", "a".repeat(5000)).note).toHaveLength(2000);
  });
  it("découpe un nom : capitales = nom de famille, sinon dernier mot, titres et diplômes retirés", () => {
    expect(splitName("Jean DUPONT")).toEqual({ firstName: "Jean", lastName: "DUPONT" });
    expect(splitName("DUPONT Jean-Marc")).toEqual({ firstName: "Jean-Marc", lastName: "DUPONT" });
    expect(splitName("Dr Claire Durand, MBA")).toEqual({ firstName: "Claire", lastName: "Durand" });
    expect(splitName("Marie de la Fontaine")).toEqual({ firstName: "Marie", lastName: "de la Fontaine" });
    expect(splitName("Madonna")).toEqual({ firstName: "", lastName: "Madonna" });
  });
  it("n'accepte comme URL de profil que du web, sans paramètres", () => {
    expect(profileUrlOf("https://a.test/in/x?y=1#z")).toBe("https://a.test/in/x");
    expect(profileUrlOf("chrome://settings")).toBe("");
    expect(profileUrlOf("javascript:alert(1)")).toBe("");
  });
});

describe("configuration du popup", () => {
  it("exige https, sauf pour localhost, et refuse les identifiants dans l'adresse", () => {
    expect(normalizeBaseUrl("https://pulsar.exemple.fr/connexion?x=1")).toBe("https://pulsar.exemple.fr");
    expect(normalizeBaseUrl("http://localhost:3100/")).toBe("http://localhost:3100");
    expect(normalizeBaseUrl("http://pulsar.exemple.fr")).toBe("");
    expect(normalizeBaseUrl("https://u:p@pulsar.exemple.fr")).toBe("");
    expect(normalizeBaseUrl("pas une adresse")).toBe("");
  });
  it("reconnaît le format d'un jeton Pulsar", () => {
    expect(looksLikeToken(`pxt_${"A".repeat(43)}`)).toBe(true);
    expect(looksLikeToken("pxt_court")).toBe(false);
  });
});

describe("manifeste", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../extension/manifest.json", import.meta.url), "utf8"));
  it("est un manifeste V3 aux permissions minimales, sans accès large aux sites", () => {
    expect(manifest.manifest_version).toBe(3);
    expect([...manifest.permissions].sort()).toEqual(["activeTab", "scripting", "storage"]);
    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.content_scripts).toBeUndefined();
  });
  it("référence des fichiers qui existent, et l'identifiant dérivé de la clé est celui de la documentation", () => {
    for (const f of [manifest.background.service_worker, manifest.action.default_popup, "content.js", "popup.js", "popup.css", "lib/extract.js", "lib/config.js"]) {
      expect(() => readFileSync(new URL(`../../extension/${f}`, import.meta.url))).not.toThrow();
    }
    const id = createHash("sha256").update(Buffer.from(manifest.key, "base64")).digest("hex").slice(0, 32).replace(/./g, (c) => String.fromCharCode(97 + parseInt(c, 16)));
    expect(id).toBe("dgojefjheahmlpgjdahjkakgbpkmdjma");
  });
});
