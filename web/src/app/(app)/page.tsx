import { CalendarDays, Clock, FileSignature, Info, Inbox, ListChecks, TrendingUp, TriangleAlert, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Block } from "@/components/data-table";
import { Crumbs } from "@/components/crumbs";
import { Empty } from "@/components/empty";
import { Kpi } from "@/components/kpi";
import { Pill, TONES } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { myDay } from "@/domain/my-day";
import { now } from "@/lib/clock";
import { formatDate, formatEuros } from "@/lib/format";
import { seesAmounts } from "@/lib/money";
import { requireUser } from "@/lib/session";

const ICON: Record<string, LucideIcon> = { coral: TriangleAlert, amber: Clock, sky: Info };

/** Anneau de progression (maquette e-02) : part des tâches qui ne sont pas en retard. */
function Ring({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 100;
  const circ = 2 * Math.PI * 30;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" role="img" aria-label={`${done} tâche(s) sur ${total} dans les délais`}>
      <circle cx="36" cy="36" r="30" fill="none" stroke="var(--secondary)" strokeWidth="7" />
      <circle cx="36" cy="36" r="30" fill="none" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)} transform="rotate(-90 36 36)" />
      <text x="36" y="41" textAnchor="middle" fontSize="16" fontWeight="800" fill="var(--foreground)">{pct}%</text>
    </svg>
  );
}

export default async function MyDay() {
  const user = await requireUser();
  const day = await myDay(user);
  const money = seesAmounts(user);
  const count = day.tasks.length;
  const late = day.tasks.filter((t) => t.tone === "coral");
  const first = late[0];
  return (
    <>
      <Crumbs title="Ma journée" />
      {first && (
        <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-[14px] bg-coral py-3 pr-3.5 pl-4 text-coral-ink">
          <TriangleAlert className="mt-px size-[18px] shrink-0 self-start" aria-hidden />
          <div className="min-w-0 flex-1">
            <b className="block text-[13.5px]">{late.length > 1 ? `${late.length} tâches demandent votre attention : ${first.title}` : first.title}</b>
            <span className="text-secondary-foreground">{first.detail}</span>
          </div>
          <Button asChild size="sm" className="bg-foreground text-card shadow-none hover:bg-foreground/85"><Link href={first.href}>{first.action}</Link></Button>
        </div>
      )}
      <section aria-label="Accueil" className="mb-4 flex flex-wrap items-center gap-5 rounded-xl border bg-[linear-gradient(120deg,var(--card)_55%,var(--accent)_100%)] px-6 py-[22px] shadow-card">
        <div className="min-w-60 flex-1">
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-extrabold tracking-[.09em] text-green-ink uppercase"><CalendarDays className="size-3.5" aria-hidden />{formatDate(now())}</p>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight">{`Bonjour ${user.name.split(" ")[0]}`}</h1>
          <p className="mt-1.5 max-w-[64ch] text-sm text-secondary-foreground">{count ? `${count} tâche(s) vous attendent${late.length ? `, dont ${late.length} en retard` : ""}.` : "Tout est à jour."}</p>
        </div>
        <div className="flex items-center gap-3.5 rounded-[18px] border bg-card px-4 py-3">
          <Ring done={count - late.length} total={count} />
          <div>
            <p className="text-[11px] font-extrabold tracking-[.07em] text-muted-foreground uppercase">Ma journée</p>
            <b className="text-[15px]">{count ? `${count - late.length} / ${count} dans les délais` : "Aucune tâche"}</b>
            <p className="text-[12.5px] text-muted-foreground">{late.length ? `${late.length} en retard` : count ? "Aucune en retard" : "Bravo, tout est fait"}</p>
          </div>
        </div>
      </section>
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {day.openNeeds !== null && <Kpi label="Besoins ouverts" value={day.openNeeds} icon={Inbox} href="/besoins" />}
          {day.weighted !== null && money && <Kpi label="Pipeline pondéré HT" value={formatEuros(day.weighted)} icon={TrendingUp} href="/besoins" />}
          {day.activeContracts !== null && <Kpi label="Contrats actifs" value={day.activeContracts} icon={FileSignature} href="/contrats" />}
          {day.toInvoice !== null && <Kpi label="À facturer HT" value={formatEuros(day.toInvoice)} icon={Wallet} href="/facturation" />}
        </div>
        <Block
          title="Mes tâches du jour"
          sub="Triées par urgence · un clic ouvre l’objet à traiter"
          icon={<ListChecks />}
          action={count ? <Pill tone={late.length ? "coral" : "green"}>{late.length ? `${late.length} en retard` : "À jour"}</Pill> : undefined}
        >
          {count === 0 ? (
            <Empty hint="Les nouvelles tâches apparaîtront ici dès qu’un objet demandera votre action.">Aucune tâche en attente.</Empty>
          ) : (
            <ul aria-label="Mes tâches" className="-mt-1">
              {day.tasks.map((task) => {
                const Icon = ICON[task.tone];
                return (
                  <li key={task.key} className="flex flex-wrap items-center gap-3 border-t py-2.5 first:border-t-0">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-[10px] ${TONES[task.tone]}`} aria-hidden><Icon className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <b className="block text-[13.5px]">{task.title}</b>
                      <span className="block text-[12.5px] text-muted-foreground">{task.detail}</span>
                    </span>
                    <Button asChild variant="secondary" size="sm"><Link href={task.href}>{task.action}</Link></Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Block>
      </div>
    </>
  );
}
