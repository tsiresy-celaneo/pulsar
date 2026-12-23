import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { createExtensionToken } from "@/domain/extension";
import type { AppEnv } from "../context";
import { access } from "../middleware";

/** Création d'un jeton d'extension (session + contrôle d'origine du site) : le jeton n'est renvoyé qu'ici, une seule fois. */
export const extensionTokensRouter = new Hono<AppEnv>()
  .use("*", access("extension", "write"))
  .post("/", zValidator("json", z.object({ label: z.string().max(200), days: z.number().int() })), async (c) => {
    const { label, days } = c.req.valid("json");
    const created = await createExtensionToken(c.get("user").id, { label, days });
    c.header("cache-control", "no-store");
    return c.json(created, 201);
  });
