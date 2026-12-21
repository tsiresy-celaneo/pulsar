import { SideNav } from "@/components/side-nav";
import { now } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { navFor, ROLES, type Role } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const items = navFor(user).map(({ href, label }) => ({ href, label }));
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <SideNav items={items} user={{ name: user.name, role: user.roles.map((r) => ROLES[r as Role] ?? r).join(", ") }} />
      <main className="min-w-0 flex-1 p-4 md:p-8">
        {process.env.PULSAR_NOW && (
          <p className="mb-4 inline-block rounded-full bg-amber px-3 py-1 text-xs font-bold text-amber-ink">
            Données fictives · date simulée : {formatDate(now())}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
