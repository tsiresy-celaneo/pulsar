import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { document } from "@/db/schema";
import { auth } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { mimeOf, readStored } from "@/lib/storage";

/** Téléchargement : la personne concernée ou l'ADV, jamais d'autre (RG-SEC-02). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.twoFactorEnabled || session.user.active === false) return new Response(null, { status: 401 });
  const id = Number((await params).id);
  const [row] = Number.isInteger(id) ? await db.select().from(document).where(eq(document.id, id)) : [];
  if (!row || (row.userId !== session.user.id && !can({ roles: session.user.roles ?? [] }, "dossiers"))) {
    return new Response(null, { status: 404 });
  }
  const bytes = await readStored(row.storedName).catch(() => null);
  if (!bytes) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": mimeOf(row.storedName),
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.fileName)}`,
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
