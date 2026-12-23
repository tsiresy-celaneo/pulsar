import { notFound } from "next/navigation";
import { competenceFile } from "@/domain/cv";
import { formatDate } from "@/lib/format";
import { now } from "@/lib/clock";
import { requireAccess } from "@/lib/session";
import { PrintButton } from "./print-button";

export const dynamic = "force-dynamic";

/** Dossier de compétences au format CELANEO : page HTML imprimable (Imprimer › Enregistrer en PDF). */
export default async function CompetenceFilePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("candidats");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const file = await competenceFile(id);
  if (!file) notFound();
  return (
    <main className="mx-auto max-w-3xl bg-white p-10 text-black print:p-0">
      <div className="mb-6 flex justify-end print:hidden"><PrintButton /></div>
      <header className="flex items-end justify-between border-b-4 border-green-ink pb-4">
        <div>
          <p className="text-xs font-extrabold tracking-widest text-green-ink uppercase">CELANEO TECH</p>
          <h1 className="text-3xl font-extrabold">Dossier de compétences</h1>
        </div>
        <p className="text-right text-sm text-muted-foreground">{file.ref}<br />{formatDate(now())}</p>
      </header>
      <section className="mt-6">
        <h2 className="text-xl font-extrabold">{file.initials} · {file.title}</h2>
        {file.city && <p className="text-muted-foreground">{file.city}</p>}
      </section>
      {file.summary && (
        <section className="mt-6">
          <h3 className="mb-1 text-sm font-extrabold tracking-widest text-green-ink uppercase">Profil</h3>
          <p className="whitespace-pre-line">{file.summary}</p>
        </section>
      )}
      <section className="mt-6">
        <h3 className="mb-2 text-sm font-extrabold tracking-widest text-green-ink uppercase">Compétences</h3>
        {file.groups.length === 0 ? <p>Aucune compétence renseignée.</p> : (
          <table className="w-full border-collapse text-left">
            <tbody>
              {file.groups.map((g) => (
                <tr key={g.level.value} className="border-b">
                  <th className="w-40 py-2 pr-4 align-top">{g.level.label}</th>
                  <td className="py-2">{g.tags.join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <footer className="mt-10 border-t pt-3 text-xs text-muted-foreground">CELANEO TECH · Document confidentiel, établi à partir du profil déclaré par le candidat.</footer>
    </main>
  );
}
