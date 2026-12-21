import { CircleCheck, FileSignature, Inbox, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { Kpi } from "@/components/kpi";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { myDay } from "@/domain/my-day";
import { now } from "@/lib/clock";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { requireUser } from "@/lib/session";

const DOT = { coral: "bg-coral-ink", amber: "bg-amber-ink", sky: "bg-sky-ink" };

export default async function MyDay() {
  const user = await requireUser();
  const day = await myDay(user);
  const money = seesAmounts(user);
  const count = day.tasks.length;
  return (
    <>
      <PageHeader eyebrow={formatDate(now())} title={`Bonjour ${user.name.split(" ")[0]}`} sub={count ? `${count} tâche(s) vous attendent.` : "Tout est à jour."} />
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {day.openNeeds !== null && <Kpi label="Besoins ouverts" value={day.openNeeds} icon={Inbox} href="/besoins" />}
          {day.weighted !== null && money && <Kpi label="Pipeline pondéré HT" value={formatEuros(day.weighted)} icon={TrendingUp} href="/besoins" />}
          {day.activeContracts !== null && <Kpi label="Contrats actifs" value={day.activeContracts} icon={FileSignature} href="/contrats" />}
          {day.toInvoice !== null && <Kpi label="À facturer HT" value={formatEuros(day.toInvoice)} icon={Wallet} href="/facturation" />}
        </div>
        <Card className="shadow-card">
          <CardHeader><CardTitle className="text-[15px] font-extrabold">Mes tâches</CardTitle></CardHeader>
          <CardContent>
            {count === 0 ? (
              <p className="flex flex-col items-center gap-2 py-6 text-muted-foreground"><CircleCheck className="size-6 text-green-ink" aria-hidden />Aucune tâche en attente.</p>
            ) : (
              <ul aria-label="Mes tâches" className="divide-y">
                {day.tasks.map((task) => (
                  <li key={task.key} className="flex flex-wrap items-center gap-3 py-2.5">
                    <span className={`size-2 rounded-full ${DOT[task.tone]}`} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <b className="block">{task.title}</b>
                      <span className="text-muted-foreground">{task.detail}</span>
                    </span>
                    <Button asChild variant="outline" size="sm"><Link href={task.href}>{task.action}</Link></Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
