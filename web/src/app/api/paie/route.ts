import { headers } from "next/headers";
import { payrollRecap } from "@/domain/payroll";
import { auth } from "@/lib/auth";
import { csv } from "@/lib/csv";
import { can } from "@/lib/permissions";

/** Export des éléments variables, réservé à l'ADV et aux administrateurs. */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.twoFactorEnabled || session.user.active === false) return new Response(null, { status: 401 });
  if (!can({ roles: session.user.roles ?? [] }, "paie")) return new Response(null, { status: 404 });
  const month = new URL(request.url).searchParams.get("mois") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return new Response(null, { status: 400 });
  const rows = await payrollRecap(month);
  const body = csv([
    ["Salarié", "Jours CRA", "Absences", "Titres-restaurant", "Frais à rembourser (€)", "Primes brutes (€)", "Saisi PayFit"],
    ...rows.map((r) => [r.name, r.days ?? "", r.absences, r.vouchers, (r.expensesCents / 100).toFixed(2).replace(".", ","), (r.commissionCents / 100).toFixed(2).replace(".", ","), r.entered ? "oui" : "non"]),
  ]);
  return new Response(body, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="paie-${month}.csv"`, "cache-control": "private, no-store" },
  });
}
