import { desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Block } from "@/components/data-table";
import { PageHeader } from "@/components/page-header";
import { db } from "@/db";
import { email } from "@/db/schema";
import { emailIsSimulated } from "@/integrations/email";

// Jamais figée au build : le contenu et l'interrupteur se lisent à chaque demande.
export const dynamic = "force-dynamic";

/** Démonstration seulement : sans connexion, elle donne accès aux liens de mot de passe. */
export default async function SimulatedMailbox() {
  if (!emailIsSimulated()) notFound();
  const mails = await db.select().from(email).orderBy(desc(email.id)).limit(50);
  return (
    <main className="mx-auto max-w-2xl p-4">
      <PageHeader eyebrow="Démonstration" title="Boîte simulée" sub="Aucun email ne part réellement." />
      <div className="grid gap-3">
        {mails.length === 0 && <Block><p>Aucun email.</p></Block>}
        {mails.map((m) => (
          <article key={m.id}>
            <Block title={m.subject}>
              <p className="text-muted-foreground">À : {m.recipient}</p>
              <p className="my-2">{m.body}</p>
              <a className="font-bold text-green-ink underline" href={m.link}>Ouvrir le lien</a>
            </Block>
          </article>
        ))}
      </div>
    </main>
  );
}
