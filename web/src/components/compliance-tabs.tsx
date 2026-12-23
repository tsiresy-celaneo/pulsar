import Link from "next/link";

const TABS = [["effectif", "Effectif et seuils"], ["elections", "Élections"], ["registres", "Registres"], ["das2", "DAS2"], ["cloture", "Clôtures"], ["controle", "Export contrôle"]] as const;
export type ComplianceTab = (typeof TABS)[number][0];

/** Navigation entre les écrans de conformité sociale. */
export function ComplianceTabs({ current }: { current: ComplianceTab }) {
  return (
    <nav aria-label="Écrans de conformité" className="mb-4 flex flex-wrap gap-2">
      {TABS.map(([path, label]) => (
        <Link key={path} href={`/conformite/${path}`} aria-current={path === current ? "page" : undefined}
          className={`rounded-full px-3 py-1 text-sm font-bold ${path === current ? "bg-mint-2 text-green-ink" : "bg-slate text-slate-ink hover:underline"}`}>{label}</Link>
      ))}
    </nav>
  );
}
