import { ActionForm } from "@/components/action-form";
import { Block, DataTable } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { TASK_LABELS, usageReport } from "@/domain/ai";
import { LISTS } from "@/domain/referential-defs";
import { listItems } from "@/domain/referentials";
import { SETTING_BY_KEY, SETTINGS } from "@/domain/setting-defs";
import { getSettings, settingHistoryEntries } from "@/domain/settings";
import { requireAccess } from "@/lib/session";

const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium" });
const num = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
const input = "h-8 rounded-lg border border-input bg-card px-2 text-sm";

export default async function SettingsPage() {
  await requireAccess("parametres");
  const values = await getSettings();
  const history = await settingHistoryEntries();
  const usage = await usageReport();
  const lists = await Promise.all(LISTS.map(async (l) => ({ ...l, items: await listItems(l.key) })));
  const groups = [...new Set(SETTINGS.map((s) => s.group))];
  return (
    <>
      <PageHeader eyebrow="Administration" title="Paramètres" sub="Seuils, délais, taux et listes de valeurs. Chaque modification est datée dans l’historique et le journal d’audit." />
      <div className="grid gap-4">
        {groups.map((group) => (
          <Block key={group} title={group}>
            <div className="grid gap-3">
              {SETTINGS.filter((s) => s.group === group).map((s) => (
                <div key={s.key} className="flex flex-wrap items-start gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                  <div className="min-w-64 flex-1">
                    <b className="block">{s.label}</b>
                    <span className="text-xs text-muted-foreground">Défaut {num(s.default)} {s.unit} · de {num(s.min)} à {num(s.max)}{values[s.key] !== s.default && " · modifié"}</span>
                  </div>
                  <ActionForm key={values[s.key]} action="parametres/setSetting" submit="Enregistrer" className="flex flex-wrap items-start gap-2">
                    <input type="hidden" name="key" value={s.key} />
                    <input name="value" aria-label={s.label} inputMode="decimal" defaultValue={String(values[s.key]).replace(".", ",")} className={`${input} w-24 text-right`} />
                    <span className="self-center text-sm text-muted-foreground">{s.unit}</span>
                  </ActionForm>
                  {values[s.key] !== s.default && (
                    <ActionForm action="parametres/resetSetting" submit="Rétablir le défaut" variant="outline" size="sm" className="flex items-start gap-2">
                      <input type="hidden" name="key" value={s.key} />
                    </ActionForm>
                  )}
                </div>
              ))}
            </div>
          </Block>
        ))}
        {lists.map((l) => (
          <Block key={l.key} title={l.label}>
            <div className="grid gap-2">
              {l.items.map((i) => (
                <div key={i.code} className="flex flex-wrap items-start gap-2">
                  <ActionForm key={i.label} action="parametres/renameItem" submit="Renommer" variant="outline" size="sm" className="flex flex-wrap items-start gap-2">
                    <input type="hidden" name="list" value={l.key} />
                    <input type="hidden" name="code" value={i.code} />
                    <input name="label" aria-label={`Libellé de ${i.label}`} defaultValue={i.label} className={`${input} w-72`} />
                  </ActionForm>
                  {i.active ? <Pill tone="green">Active</Pill> : <Pill tone="slate">Désactivée</Pill>}
                  <ActionForm action="parametres/setItemActive" submit={i.active ? "Désactiver" : "Réactiver"} variant="outline" size="sm" className="flex items-start gap-2">
                    <input type="hidden" name="list" value={l.key} />
                    <input type="hidden" name="code" value={i.code} />
                    <input type="hidden" name="active" value={String(!i.active)} />
                  </ActionForm>
                </div>
              ))}
              <ActionForm action="parametres/addItem" submit="Ajouter" className="mt-2 flex flex-wrap items-start gap-2">
                <input type="hidden" name="list" value={l.key} />
                <input name="label" aria-label={`Nouvelle valeur pour ${l.label}`} placeholder="Nouvelle valeur" className={`${input} w-72`} />
              </ActionForm>
              <p className="text-xs text-muted-foreground">Une valeur désactivée n’est plus proposée mais reste lisible sur les dossiers existants. Rien n’est supprimé.</p>
            </div>
          </Block>
        ))}
        <Block title="Usage de l’assistant IA">
          <p className="mb-3 text-muted-foreground">
            {usage.totals.calls} appel(s) traité(s), {usage.totals.refused} refusé(s) par un garde-fou ou les droits · retours : {usage.totals.useful} utile(s), {usage.totals.notUseful} pas utile(s). Le contenu des échanges n’est pas journalisé ici.
          </p>
          <DataTable
            head={["Jour", "Utilisateur", "Fonction", "Issue", "Fournisseur", "Retour"]}
            empty="Aucun appel à l’assistant."
            rows={usage.rows.map((u) => ({ key: u.id, cells: [u.day, u.who ?? "Compte supprimé", TASK_LABELS[u.task] ?? u.task, u.status === "ok" ? "Traité" : "Refusé", u.provider, u.feedback === "utile" ? "Utile" : u.feedback === "pas_utile" ? "Pas utile" : "—"] }))}
          />
        </Block>
        <Block title="Historique des paramètres chiffrés">
          <DataTable
            head={["Date", "Auteur", "Paramètre", "Ancienne valeur", "Nouvelle valeur"]}
            empty="Aucune modification : toutes les valeurs sont celles par défaut."
            rows={history.map((h) => {
              const def = SETTING_BY_KEY.get(h.key);
              return { key: h.id, cells: [when.format(h.at), h.by ?? "Système", def?.label ?? h.key, `${num(h.oldValue)} ${def?.unit ?? ""}`, `${num(h.newValue)} ${def?.unit ?? ""}`] };
            })}
          />
        </Block>
      </div>
    </>
  );
}
