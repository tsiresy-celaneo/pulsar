import { Hono } from "hono";
import { resendOutbox, setConnectorEnabled, testConnection } from "@/integrations/admin";
import { setObjective } from "@/domain/objectives";
import { addItem, renameItem, setItemActive } from "@/domain/referentials";
import { resetSetting, setSetting } from "@/domain/settings";
import { INDICATORS } from "@/domain/stats-rules";
import { text } from "@/lib/action";
import type { AppEnv } from "../context";
import { form, num } from "../form";
import { access } from "../middleware";

/** Formulaires d'administration : paramètres chiffrés et référentiels. */
export const adminForms = new Hono<AppEnv>()
  .post("/parametres/setSetting", access("parametres", "write"), form(async (user, f) => { await setSetting(user.id, text(f, "key"), text(f, "value")); }))
  .post("/parametres/resetSetting", access("parametres", "write"), form(async (user, f) => { await resetSetting(user.id, text(f, "key")); }))
  .post("/parametres/addItem", access("parametres", "write"), form(async (user, f) => { await addItem(user.id, text(f, "list"), text(f, "label")); }))
  .post("/parametres/renameItem", access("parametres", "write"), form(async (user, f) => { await renameItem(user.id, text(f, "list"), text(f, "code"), text(f, "label")); }))
  .post("/parametres/setItemActive", access("parametres", "write"), form(async (user, f) => { await setItemActive(user.id, text(f, "list"), text(f, "code"), text(f, "active") === "true"); }))
  // Connecteurs : test de connexion, interrupteur, renvoi d'un envoi en attente.
  .post("/integrations/test", access("integrations", "write"), form(async (user, f) => { await testConnection(user.id, text(f, "service")); }))
  .post("/integrations/toggle", access("integrations", "write"), form(async (user, f) => { await setConnectorEnabled(user.id, text(f, "service"), text(f, "enabled") === "true"); }))
  .post("/integrations/resend", access("integrations", "write"), form(async (user, f) => { await resendOutbox(user.id, num(f, "id")); }))
  // Objectif annuel d'un indicateur : saisi dans l'unité affichée (€ pour un montant, nombre sinon).
  .post("/statistiques/setObjective", access("objectifs", "write"), form(async (user, f) => {
    const metric = text(f, "metric");
    const raw = Number(String(f.get("target") ?? "").replace(",", ".")) || 0;
    const target = INDICATORS.find((i) => i.key === metric)?.format === "cents" ? Math.round(raw * 100) : raw;
    await setObjective(user, metric, num(f, "year"), target);
  }));
