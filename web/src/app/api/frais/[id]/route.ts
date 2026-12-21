import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { expense } from "@/db/schema";
import { canDecideExpense } from "@/domain/expenses";
import { auth } from "@/lib/auth";
import { fileResponse } from "@/lib/download";

/** Justificatif : l'auteur ou un valideur de son périmètre. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.twoFactorEnabled || session.user.active === false) return new Response(null, { status: 401 });
  const id = Number((await params).id);
  const [row] = Number.isInteger(id) ? await db.select().from(expense).where(eq(expense.id, id)) : [];
  const viewer = { id: session.user.id, roles: session.user.roles ?? [] };
  if (!row?.storedName || (row.userId !== viewer.id && !(await canDecideExpense(viewer, row.userId)))) return new Response(null, { status: 404 });
  return fileResponse(row.storedName, `justificatif-${row.id}${row.storedName.slice(row.storedName.lastIndexOf("."))}`);
}
