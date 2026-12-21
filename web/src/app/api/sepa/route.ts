import { headers } from "next/headers";
import { DomainError } from "@/domain/errors";
import { payBatch } from "@/domain/suppliers";
import { auth } from "@/lib/auth";
import { now } from "@/lib/clock";
import { sepaXml } from "@/lib/sepa";

/** UC-24 : le lot de virements est validé par un administrateur. POST uniquement, même origine. */
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(process.env.BETTER_AUTH_URL!).origin) return new Response(null, { status: 403 });
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.twoFactorEnabled || session.user.active === false) return new Response(null, { status: 401 });
  if (!(session.user.roles ?? []).some((r) => r === "AD" || r === "SA")) return new Response("Réservé aux administrateurs.", { status: 403 });
  try {
    const paid = await payBatch(session.user.id);
    const body = sepaXml(now(), paid.map((o) => ({ id: o.id, supplier: o.supplier, iban: o.iban, invoiceNumber: o.invoiceNumber!, cents: Math.round(o.amountCents * 1.2) })));
    return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "content-disposition": 'attachment; filename="virements-sepa.xml"', "cache-control": "private, no-store" } });
  } catch (error) {
    if (error instanceof DomainError) return new Response(error.message, { status: 409 });
    throw error;
  }
}
