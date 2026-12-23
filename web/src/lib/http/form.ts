import type { Context } from "hono";
import { DomainError } from "@/domain/errors";
import type { AppEnv, ApiUser } from "./context";

/** "" ou rien = succès ; un texte = refus affiché dans le formulaire ; `{ redirect }` = aller sur une autre page. */
export type FormOutcome = string | void | { redirect: string };

/**
 * Route de formulaire : reçoit un FormData, répond `{ error, redirect? }`.
 * Un refus métier (DomainError) est un message de formulaire, pas une erreur serveur.
 */
export const form = (work: (user: ApiUser, form: FormData, c: Context<AppEnv>) => Promise<FormOutcome>) => async (c: Context<AppEnv>) => {
  const data = await c.req.formData();
  try {
    const out = await work(c.get("user"), data, c);
    if (out && typeof out === "object") return c.json({ error: "", redirect: out.redirect });
    return c.json({ error: out || "" });
  } catch (error) {
    if (error instanceof DomainError) return c.json({ error: error.message });
    throw error;
  }
};

export const num = (f: FormData, name: string) => Number(f.get(name));
export const cents = (f: FormData, name: string) => Math.round(Number(String(f.get(name) ?? "").trim().replace(",", ".") || 0) * 100);
/** Fichier envoyé, ou rien s'il est vide. */
export const bytesOf = async (f: FormData, name: string) => {
  const file = f.get(name);
  return file instanceof File && file.size ? new Uint8Array(await file.arrayBuffer()) : undefined;
};
