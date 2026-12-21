import { asc, isNull } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { ConfirmButton } from "@/components/confirm-button";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import { account, reporting, user } from "@/db/schema";
import { ROLES, type Role } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { assignManager, resendInvitation, resetTotp, setActive } from "./actions";
import { NewUser } from "./new-user";

export default async function UsersPage() {
  const actor = await requireAccess("utilisateurs");
  const users = await db.select().from(user).orderBy(asc(user.name));
  const activated = new Set((await db.select({ userId: account.userId }).from(account)).map((a) => a.userId));
  const links = await db.select().from(reporting).where(isNull(reporting.endDate));
  const managerOf = new Map(links.map((l) => [l.userId, l.managerId]));
  // CA-298 : le rôle Super administrateur n'est proposé qu'à un Super administrateur.
  const assignable = Object.entries(ROLES).filter(([code]) => code !== "SA" || actor.roles.includes("SA"));
  return (
    <>
      <PageHeader eyebrow="Administration" title="Utilisateurs" sub="Comptes et rôles. La double authentification s’active à la première connexion." />
      <div className="grid gap-4">
        <Card>
          <CardContent>
            <Table className="[&_td]:whitespace-normal">
              <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Rôles</TableHead><TableHead>Responsable</TableHead><TableHead>Statut</TableHead><TableHead>Double authentification</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell><b className="block">{u.name}</b><span className="text-muted-foreground">{u.email}</span></TableCell>
                    <TableCell className="whitespace-normal">{u.roles.map((r) => ROLES[r as Role] ?? r).join(", ")}</TableCell>
                    <TableCell>
                      <ActionForm key={managerOf.get(u.id) ?? "none"} action={assignManager} submit="Rattacher" className="grid gap-1">
                        <input type="hidden" name="id" value={u.id} />
                        <select name="managerId" aria-label={`Responsable de ${u.name}`} defaultValue={managerOf.get(u.id) ?? ""} className="h-8 rounded-lg border border-input bg-card px-2 text-sm">
                          <option value="">Aucun</option>
                          {users.filter((m) => m.id !== u.id && m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </ActionForm>
                    </TableCell>
                    <TableCell>{!u.active ? <Pill tone="slate">Désactivé</Pill> : activated.has(u.id) ? <Pill tone="green">Actif</Pill> : (
                        <form action={resendInvitation} className="grid justify-items-start gap-1">
                          <input type="hidden" name="id" value={u.id} />
                          <Pill tone="amber">Invité</Pill>
                          <Button variant="link" size="sm" className="h-auto p-0">Renvoyer l’invitation</Button>
                        </form>
                      )}</TableCell>
                    <TableCell>
                      {actor.roles.includes("SA") && u.id !== actor.id && u.twoFactorEnabled ? (
                        <details>
                          <summary className="cursor-pointer font-bold text-green-ink">Réinitialiser</summary>
                          <ActionForm action={resetTotp} submit="Confirmer" className="mt-2 grid gap-2">
                            <input type="hidden" name="id" value={u.id} />
                            <input name="reason" required aria-label={`Motif pour ${u.name}`} placeholder="Motif" className="h-8 w-36 rounded-lg border border-input bg-card px-2 text-sm" />
                          </ActionForm>
                        </details>
                      ) : u.twoFactorEnabled ? "Active" : "À activer"}
                    </TableCell>
                    <TableCell className="text-right">
                      {u.id !== actor.id && (
                        <form action={setActive}>
                          <input type="hidden" name="id" value={u.id} />
                          <input type="hidden" name="active" value={String(!u.active)} />
                          <ConfirmButton variant="outline" size="sm" message={u.active ? `Désactiver ${u.name} ? Ses sessions seront fermées.` : `Réactiver ${u.name} ?`}>{u.active ? "Désactiver" : "Réactiver"}</ConfirmButton>
                        </form>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Nouveau compte</CardTitle></CardHeader>
          <CardContent><NewUser roles={assignable} /></CardContent>
        </Card>
      </div>
    </>
  );
}
