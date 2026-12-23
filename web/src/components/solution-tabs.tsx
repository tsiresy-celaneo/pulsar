import Link from "next/link";

const TABS = [["", "Affaire"], ["/contrat", "Fiche contrat"], ["/jalons", "Jalons et factures"], ["/incidents", "Incidents"]] as const;

/** Navigation entre les écrans d'une affaire signée. */
export function SolutionTabs({ id, current }: { id: number; current: "" | "/contrat" | "/jalons" | "/incidents" }) {
  return (
    <nav aria-label="Écrans de l’affaire" className="mb-4 flex flex-wrap gap-2">
      {TABS.map(([path, label]) => (
        <Link key={path} href={`/solution/${id}${path}`} aria-current={path === current ? "page" : undefined}
          className={`rounded-full px-3 py-1 text-sm font-bold ${path === current ? "bg-mint-2 text-green-ink" : "bg-slate text-slate-ink hover:underline"}`}>{label}</Link>
      ))}
    </nav>
  );
}
