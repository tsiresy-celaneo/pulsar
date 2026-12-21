import { asc, isNull } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import { reporting, user } from "@/db/schema";
import { ROLES, type Role } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { assignManager, setActive } from "./actions";
import { NewUser } from "./new-user";

export default async function UsersPage() {
  const actor = await requireAccess("utilisateurs");
  const users = await db.select().from(user).orderBy(asc(user.name));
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
            <Table>
              <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Rôles</TableHead><TableHead>Responsable</TableHead><TableHead>Statut</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell><b className="block">{u.name}</b><span className="text-muted-foreground">{u.email}</span></TableCell>
                    <TableCell className="whitespace-normal">{u.roles.map((r) => ROLES[r as Role] ?? r).join(", ")}</TableCell>
                    <TableCell>
                      <ActionForm key={managerOf.get(u.id) ?? "none"} action={assignManager} submit="Rattacher" className="flex items-end gap-2">
                        <input type="hidden" name="id" value={u.id} />
                        <select name="managerId" aria-label={`Responsable de ${u.name}`} defaultValue={managerOf.get(u.id) ?? ""} className="h-8 rounded-lg border border-input bg-card px-2 text-sm">
                          <option value="">Aucun</option>
                          {users.filter((m) => m.id !== u.id && m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </ActionForm>
                    </TableCell>
                    <TableCell><Pill tone={u.active ? "green" : "slate"}>{u.active ? "Actif" : "Désactivé"}</Pill></TableCell>
                    <TableCell className="text-right">
                      {u.id !== actor.id && (
                        <form action={setActive}>
                          <input type="hidden" name="id" value={u.id} />
                          <input type="hidden" name="active" value={String(!u.active)} />
                          <Button variant="outline" size="sm">{u.active ? "Désactiver" : "Réactiver"}</Button>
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
