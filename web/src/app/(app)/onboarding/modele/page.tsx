import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { templateSteps } from "@/domain/onboarding";
import { LINKS, OWNERS } from "@/domain/onboarding-rules";
import { requireAccess } from "@/lib/session";

const CELL = "h-8 rounded-lg border border-input bg-card px-2 text-sm";

export default async function OnboardingTemplatePage() {
  await requireAccess("onboarding", "write");
  const steps = await templateSteps();
  return (
    <>
      <PageHeader eyebrow="RH" title="Checklist d’onboarding" sub="Quinze étapes. Les changements valent pour les prochains onboardings ; ceux en cours gardent leur copie." />
      <Block>
        <ActionForm action="onboarding/configure" submit="Enregistrer la checklist" className="grid gap-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr><th className="p-1">N°</th><th className="p-1">Intitulé</th><th className="p-1">Responsable</th><th className="p-1">Échéance (jours / arrivée)</th><th className="p-1">Bloquante</th><th className="p-1">Exige du dossier</th></tr></thead>
              <tbody>
                {steps.map((s, i) => {
                  const n = i + 1;
                  return (
                    <tr key={n}>
                      <td className="p-1">{n}</td>
                      <td className="p-1"><input name={`label-${n}`} aria-label={`Intitulé de l’étape ${n}`} defaultValue={s.label} maxLength={120} required className={`${CELL} w-80`} /></td>
                      <td className="p-1"><select name={`owner-${n}`} aria-label={`Responsable de l’étape ${n}`} defaultValue={s.owner} className={CELL}>{Object.entries(OWNERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                      <td className="p-1"><input name={`offset-${n}`} type="number" min={-90} max={90} step={1} aria-label={`Échéance de l’étape ${n}`} defaultValue={s.offset} required className={`${CELL} w-20`} /></td>
                      <td className="p-1"><input name={`blocking-${n}`} type="checkbox" aria-label={`Étape ${n} bloquante`} defaultChecked={s.blocking} /></td>
                      <td className="p-1"><select name={`link-${n}`} aria-label={`Lien dossier de l’étape ${n}`} defaultValue={s.link ?? ""} className={CELL}><option value="">Aucun</option>{Object.entries(LINKS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ActionForm>
      </Block>
    </>
  );
}
