import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "@/db";
import { expense } from "@/db/schema";
import { canDecideExpense } from "@/domain/expenses";
import { fileResponse } from "@/lib/download";
import type { AppEnv } from "../context";

/** Justificatif : l'auteur ou un valideur de son périmètre. */
export const expensesRouter = new Hono<AppEnv>().get("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const [row] = Number.isInteger(id) ? await db.select().from(expense).where(eq(expense.id, id)) : [];
  const user = c.get("user");
  if (!row?.storedName || (row.userId !== user.id && !(await canDecideExpense(user, row.userId)))) return c.json({ error: "introuvable" }, 404);
  return fileResponse(row.storedName, `justificatif-${row.id}${row.storedName.slice(row.storedName.lastIndexOf("."))}`);
});
