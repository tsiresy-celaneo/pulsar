import { AppShell } from "@/components/app-shell";
import { AssistantPanel } from "@/components/assistant-panel";
import { now } from "@/lib/clock";
import { formatDate } from "@/lib/format";
import { can, navGroups, ROLES, type Role } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const assistant = can(user, "assistant");
  return (
    <AppShell
      groups={navGroups(user)}
      user={{ name: user.name, role: user.roles.map((r) => ROLES[r as Role] ?? r).join(", ") }}
      assistant={assistant}
      messages={can(user, "messagerie")}
      simDate={process.env.PULSAR_NOW ? `date simulée ${formatDate(now())}` : undefined}
    >
      {children}
      {assistant && <AssistantPanel />}
    </AppShell>
  );
}
