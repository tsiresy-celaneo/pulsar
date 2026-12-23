import { ActionForm } from "@/components/action-form";
import { DataTable } from "@/components/data-table";
import { Pill } from "@/components/page-header";
import { canAct } from "@/domain/onboarding";
import { isLate, LINKS, OWNERS, type Link, type Owner } from "@/domain/onboarding-rules";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/permissions";
import { today } from "@/domain/contracts";

type Detail = Parameters<typeof canAct>[1] & { steps: { id: number; position: number; label: string; owner: string; dueOn: string; blocking: boolean; link: string | null; status: string; doneOn: string | null }[] };

/** Étapes d'un onboarding ; les actions ne s'affichent que pour qui peut agir (le domaine revérifie à l'envoi). */
export function OnboardingSteps({ ob, viewer }: { ob: Detail; viewer: { id: string; roles: string[] } }) {
  const on = today();
  const rh = can(viewer, "onboarding", "write");
  return (
    <DataTable
      plain
      head={["N°", "Étape", "Responsable", "Échéance", "Dossier", "Statut", "Action"]}
      empty="Aucune étape."
      rows={ob.steps.map((s) => {
        const late = isLate(s, on);
        const open = s.status === "a_faire" && !ob.completedOn;
        return {
          key: s.id,
          cells: [
            s.position,
            <span key="l"><b>{s.label}</b>{s.blocking && <> <Pill tone="amber">Bloquante</Pill></>}</span>,
            OWNERS[s.owner as Owner],
            formatDate(s.dueOn),
            s.link ? LINKS[s.link as Link] : "—",
            <Pill key="s" tone={s.status === "fait" ? "green" : s.status === "ignoree" ? "slate" : late ? "coral" : "sky"}>
              {s.status === "fait" ? `Fait le ${formatDate(s.doneOn!)}` : s.status === "ignoree" ? "Ignorée" : late ? "En retard" : "À faire"}
            </Pill>,
            open && canAct(viewer, ob, s) ? (
              <span key="a" className="flex flex-wrap gap-2">
                <ActionForm action="onboarding/step" submit="Marquer fait" size="sm" className="flex flex-col gap-1"><input type="hidden" name="id" value={s.id} /><input type="hidden" name="intent" value="done" /></ActionForm>
                {rh && !s.blocking && <ActionForm action="onboarding/step" submit="Ignorer" size="sm" variant="outline" confirm="Ignorer cette étape ?" className="flex flex-col gap-1"><input type="hidden" name="id" value={s.id} /><input type="hidden" name="intent" value="skip" /></ActionForm>}
              </span>
            ) : "—",
          ],
        };
      })}
    />
  );
}
