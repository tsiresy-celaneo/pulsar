import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { ask, assistantState, clearHistory, FEEDBACK, giveFeedback, history, runTask } from "@/domain/ai";
import type { AppEnv } from "../context";
import { access } from "../middleware";

const id = z.number().int().positive();
const task = z.discriminatedUnion("task", [
  z.object({ task: z.literal("summarize_need"), needId: id }),
  z.object({ task: z.literal("summarize_thread"), threadId: id }),
  z.object({ task: z.literal("suggest_reply"), threadId: id }),
  z.object({ task: z.literal("dunning_draft"), invoiceId: id }),
  z.object({ task: z.literal("extract_tags"), text: z.string() }),
]);

/** Assistant IA (JSON) : conversation, fonctions ciblées (brouillons), retour d'information. Les refus métier reviennent en 409 `{ error }`. */
export const assistantRouter = new Hono<AppEnv>()
  .use("*", access("assistant"))
  .get("/state", async (c) => c.json(await assistantState(c.get("user"))))
  .get("/history", async (c) => c.json(await history(c.get("user"))))
  .post("/chat", zValidator("json", z.object({ question: z.string() })), async (c) => c.json(await ask(c.get("user"), c.req.valid("json").question)))
  .post("/run", zValidator("json", task), async (c) => c.json(await runTask(c.get("user"), c.req.valid("json"))))
  .post("/feedback", zValidator("json", z.object({ usageId: id, value: z.enum(FEEDBACK) })), async (c) => {
    const { usageId, value } = c.req.valid("json");
    await giveFeedback(c.get("user"), usageId, value);
    return c.json({ ok: true });
  })
  .post("/clear", async (c) => { await clearHistory(c.get("user")); return c.json({ ok: true }); });
