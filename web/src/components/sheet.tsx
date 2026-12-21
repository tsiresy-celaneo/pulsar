import { and, eq } from "drizzle-orm";
import { Block } from "@/components/data-table";
import { DayGrid } from "@/components/day-grid";
import { MonthNav } from "@/components/month-nav";
import { PageHeader, Pill } from "@/components/page-header";
import { db } from "@/db";
import { contract } from "@/db/schema";
import { today } from "@/domain/contracts";
import { DomainError } from "@/domain/errors";
import { totalDays } from "@/domain/timesheet-rules";
import { sheetContext } from "@/domain/timesheets";
import type { SessionUser } from "@/lib/session";
import { SHEET_STATUS, type SheetStatus } from "@/lib/timesheet-status";
import { SheetForm } from "@/app/(app)/mon-cra/sheet-form";

/** Saisie du mois : CRA d'un salarié ou relevé d'activité d'un freelance. */
export async function Sheet({ user, month: asked, freelance }: { user: SessionUser; month?: string; freelance?: boolean }) {
  const current = today().slice(0, 7);
  const month = asked ?? current;
  const [mine] = await db.select({ id: contract.id }).from(contract).where(and(eq(contract.consultantId, user.id), eq(contract.status, "actif")));

  let context: Awaited<ReturnType<typeof sheetContext>> | null = null;
  let message = `Vous n’avez aucune mission active : il n’y a pas de ${freelance ? "relevé" : "CRA"} à remplir.`;
  if (mine) {
    try {
      context = await sheetContext(mine.id, month);
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      message = error.message;
    }
  }

  const sheet = context?.sheet;
  const status = (sheet?.status ?? "brouillon") as SheetStatus;
  return (
    <>
      <PageHeader eyebrow={freelance ? "Portail freelance" : "Mon espace"} title={freelance ? "Mon relevé d’activité" : "Mon CRA"} sub={context ? `${context.contract.company} · ${context.contract.number}` : undefined}>
        {mine && /^\d{4}-\d{2}$/.test(month) && <MonthNav path={freelance ? "/mon-releve" : "/mon-cra"} month={month} current={current} />}
      </PageHeader>
      <Block>
        {!context ? <p className="py-4 text-center">{message}</p> : (
          <div className="grid gap-4">
            <p className="flex items-center gap-2">
              <Pill tone={SHEET_STATUS[status].tone}>{sheet ? SHEET_STATUS[status].label : "Non commencé"}</Pill>
              {sheet && <span>{totalDays(sheet.days)} jour(s) déclaré(s)</span>}
            </p>
            {status === "brouillon" && sheet?.note && <p className="rounded-lg bg-coral px-3 py-2 text-coral-ink">Correction demandée : {sheet.note}</p>}
            {status === "brouillon" ? (
              <SheetForm freelance={freelance} key={`${month}-${sheet?.submittedAt ?? "new"}`}>
                <input type="hidden" name="contractId" value={context.contract.id} />
                <input type="hidden" name="month" value={month} />
                <DayGrid expected={context.expected} absences={context.absences} days={sheet?.days} />
              </SheetForm>
            ) : (
              <DayGrid expected={context.expected} absences={context.absences} days={sheet?.days} readOnly />
            )}
          </div>
        )}
      </Block>
    </>
  );
}
