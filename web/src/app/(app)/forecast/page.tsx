import { asc } from "drizzle-orm";
import Link from "next/link";
import { Block, DataTable } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { user as users } from "@/db/schema";
import { listNeeds } from "@/domain/need-list";
import { scopeOf, seesNeed } from "@/domain/scope";
import { formatEuros } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { StagePill } from "../besoins/need-badges";

export default async function ForecastPage() {
  const user = await requireAccess("marges");
  const scope = await scopeOf(user);
  // RG-CRM-06 : le pondéré exclut les affaires signées et perdues.
  const open = (await listNeeds()).filter((n) => seesNeed(scope, n) && n.stage !== "signe" && n.stage !== "perdu").sort((a, b) => b.weighted - a.weighted);
  const names = new Map((await db.select().from(users).orderBy(asc(users.name))).map((u) => [u.id, u.name]));
  const byOwner = Object.entries(Object.groupBy(open, (n) => n.ownerId));
  const sum = (list: typeof open, key: "amount" | "weighted") => list.reduce((s, n) => s + n[key], 0);
  return (
    <>
      <PageHeader eyebrow="Commercial ESN" title="Forecast" sub={`Pipeline ouvert ${formatEuros(sum(open, "amount"))} HT · pondéré ${formatEuros(sum(open, "weighted"))}`} />
      <div className="grid gap-4">
        <Block title="Par commercial">
          <DataTable
            head={["Commercial", "Besoins", "Montant HT", "Pondéré HT"]}
            empty="Aucun besoin ouvert."
            rows={byOwner.map(([owner, list]) => ({ key: owner, cells: [<b key="n">{names.get(owner) ?? "—"}</b>, list!.length, formatEuros(sum(list!, "amount")), formatEuros(sum(list!, "weighted"))] }))}
          />
        </Block>
        <Block title="Affaires au forecast">
          <DataTable
            head={["Besoin", "Étape", "Client", "Montant HT", "Pondéré HT"]}
            empty="Aucun besoin ouvert."
            rows={open.map((n) => ({ key: n.id, cells: [<Link key="l" className="font-bold text-green-ink hover:underline" href={`/besoins/${n.id}`}>{n.title}</Link>, <StagePill key="s" stage={n.stage} />, n.company, formatEuros(n.amount), formatEuros(n.weighted)] }))}
          />
        </Block>
      </div>
    </>
  );
}
