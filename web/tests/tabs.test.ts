import { describe, expect, it } from "vitest";
import { resolveTab, tabForKey, withTab } from "@/lib/tabs";

const keys = ["a", "b", "c"];

describe("onglets", () => {
  it("retient l'onglet demandé quand il existe", () => expect(resolveTab(keys, "b")).toBe("b"));
  it("retombe sur le premier onglet pour une valeur inconnue ou absente", () => {
    expect(resolveTab(keys, "zzz")).toBe("a");
    expect(resolveTab(keys, null)).toBe("a");
  });
  it("navigue au clavier en boucle", () => {
    expect(tabForKey(keys, "c", "ArrowRight")).toBe("a");
    expect(tabForKey(keys, "a", "ArrowLeft")).toBe("c");
    expect(tabForKey(keys, "b", "Home")).toBe("a");
    expect(tabForKey(keys, "b", "End")).toBe("c");
  });
  it("ignore les autres touches", () => expect(tabForKey(keys, "a", "Enter")).toBeNull());
  it("écrit l'onglet dans l'adresse sans perdre les autres paramètres", () => {
    expect(withTab("?mois=2026-10", "a", "b")).toBe("?mois=2026-10&onglet=b");
    expect(withTab("?onglet=b&mois=2026-10", "a", "a")).toBe("?mois=2026-10");
    expect(withTab("?onglet=b", "a", "a")).toBe("");
  });
});
