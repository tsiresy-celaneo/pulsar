import { asc } from "drizzle-orm";
import { PageHeader, Pill } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/db";
import { user } from "@/db/schema";
import { ROLES, type Role } from "@/lib/permissions";
import { requireAccess } from "@/lib/session";
import { setActive } from "./actions";
import { NewUser } from "./new-user";

export default async function UsersPage() {
  const actor = await requireAccess("utilisateurs");
  const users = await db.select().from(user).orderBy(asc(user.name));
  // CA-298 : le rôle Super administrateur n'est proposé qu'à un Super administrateur.
  const assignable = Object.entries(ROLES).filter(([code]) => code !== "SA" || actor.roles.includes("SA"));
  return (
    <>
      <PageHeader eyebrow="Administration" title="Utilisateurs" sub="Comptes et rôles. La double authentification s’active à la première connexion." />
      <div className="grid gap-4">
        <Card>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Email</TableHead><TableHead>Rôles</TableHead><TableHead>Statut</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-bold">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.roles.map((r) => ROLES[r as Role] ?? r).join(", ")}</TableCell>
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
