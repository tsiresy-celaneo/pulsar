import Link from "next/link";
import { notFound } from "next/navigation";
import { AiAction } from "@/components/ai-action";
import { ActionForm } from "@/components/action-form";
import { Block } from "@/components/data-table";
import { PageHeader, Pill } from "@/components/page-header";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DomainError } from "@/domain/errors";
import { MAX_BODY, openThread } from "@/domain/messages";
import { requireAccess } from "@/lib/session";

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAccess("messagerie");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  // Fil inexistant ou étranger : même réponse.
  const open = await openThread(user, id).catch((e) => { if (e instanceof DomainError) notFound(); throw e; });
  const stamp = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" });
  return (
    <>
      <PageHeader eyebrow="Messagerie" title={open.thread.subject} sub={`Participants : ${open.participants.map((p) => p.name).join(", ")}`}>
        <Link className="rounded-lg border border-input px-3 py-1.5 font-bold" href="/messages">Tous les fils</Link>
        {open.link && <Link className="rounded-lg border border-input px-3 py-1.5 font-bold" href={open.link.href}>{open.link.label}</Link>}
      </PageHeader>
      <div className="grid gap-4">
        <Block>
          <ol aria-label="Messages" className="grid gap-3">
            {open.messages.map((m) => (
              <li key={m.id} className="rounded-lg bg-muted/50 px-3 py-2">
                <p className="text-muted-foreground"><b className="text-foreground">{m.author ?? "Compte supprimé"}</b> · {stamp.format(m.at)} {m.unread && <Pill tone="sky">Nouveau</Pill>}</p>
                <p className="whitespace-pre-wrap">{m.body}</p>
              </li>
            ))}
          </ol>
        </Block>
        <Block title="Assistant IA">
          <div className="grid gap-4 md:grid-cols-2">
            <AiAction request={{ task: "summarize_thread", threadId: id }} label="Résumer ce fil" />
            <AiAction request={{ task: "suggest_reply", threadId: id }} label="Suggérer une réponse" />
          </div>
        </Block>
        <Block title="Répondre">
          <ActionForm action="messages/reply" submit="Répondre" className="grid gap-3">
            <input type="hidden" name="threadId" value={id} />
            <Label htmlFor="body">Votre réponse</Label>
            <Textarea id="body" name="body" rows={3} maxLength={MAX_BODY} required />
          </ActionForm>
        </Block>
      </div>
    </>
  );
}
