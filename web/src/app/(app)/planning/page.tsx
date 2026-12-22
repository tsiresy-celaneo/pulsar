import { Block } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { planning } from "@/domain/planning";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";
import { monthLabel } from "@/lib/timesheet-status";

export default async function PlanningPage() {
  const user = await requireAccess("planning");
  const { months, rows } = await planning(user);
  return (
    <>
      <PageHeader eyebrow="Missions" title="Planning des ressources" sub="12 mois : missions en cours, intercontrat et absences validées." />
      <Block>
        {rows.length === 0 ? <p className="py-4 text-center text-muted-foreground">Aucune ressource dans votre périmètre.</p> : (
          <div tabIndex={0} role="region" aria-label="Planning" className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-separate border-spacing-y-1 text-xs">
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 bg-card pr-3 text-left">Ressource</th>
                  {months.map((m) => <th key={m} scope="col" className="px-1 font-extrabold capitalize">{monthLabel(m).replace(/ 20(\d\d)/, " $1")}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row" className="sticky left-0 bg-card pr-3 text-left">
                      <b className="block">{r.name}</b>
                      <span className="font-normal text-muted-foreground">{r.freelance ? "Freelance" : "Salarié"}{r.freeFrom ? ` · libre après le ${formatDate(r.freeFrom)}` : " · en intercontrat"}</span>
                    </th>
                    {r.cells.map((c) => (
                      <td key={c.month} className={`rounded-md px-1 py-1.5 text-center ${c.kind === "mission" ? "bg-mint-2 text-green-ink" : "bg-amber text-amber-ink"}`}>
                        <span className="block truncate font-bold" title={c.kind === "mission" ? c.client : "Intercontrat"}>{c.kind === "mission" ? c.client : "Inter."}</span>
                        {c.absentDays > 0 && <Pill tone="sky">absence</Pill>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Block>
    </>
  );
}
