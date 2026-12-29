"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AiFeedback, aiCall } from "@/components/ai-feedback";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";

type Message = { id: number; role: "user" | "assistant"; content: string; sources: { label: string; href: string }[]; usageId: number | null; feedback: string | null };
type State = { enabled: boolean; limit: number; used: number; remaining: number };

const SUGGESTIONS = ["Quelles sont mes tâches ?", "Quels besoins sont ouverts ?", "Quelles factures sont en retard ?", "Mes congés à venir", "Ai-je des messages non lus ?"];

/** Panneau Assistant (E-05) : calque latéral accessible de tous les écrans, historique propre à l'utilisateur, réponses sourcées. */
export function AssistantPanel() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const end = useRef<HTMLLIElement>(null);

  const refresh = async () => {
    const [s, h] = await Promise.all([aiCall<State>("state"), aiCall<Message[]>("history")]);
    setState(s.data ?? null);
    setMessages(h.data ?? []);
    setError(s.error ?? h.error ?? "");
  };
  // Ouvert par le bouton « Assistant » de la barre du haut ; le focus lui revient à la fermeture.
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const onOpen = () => { opener.current = document.activeElement as HTMLElement | null; setOpen(true); void refresh(); };
    window.addEventListener("pulsar:assistant", onOpen);
    return () => window.removeEventListener("pulsar:assistant", onOpen);
  }, []);
  useEffect(() => { end.current?.scrollIntoView?.({ block: "end" }); }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || pending) return;
    setPending(true);
    setError("");
    const { error } = await aiCall("chat", { question: text });
    setPending(false);
    if (error) setError(error);
    else setQuestion("");
    await refresh();
  };

  return (
    <Drawer open={open} onOpenChange={(next) => { setOpen(next); if (next) void refresh(); }}>
      <DrawerContent title="Assistant Pulsar" description="IA simulée : réponses limitées à vos droits, à vérifier." onCloseAutoFocus={(e) => { e.preventDefault(); opener.current?.focus(); }}>
        <div className="flex h-full flex-col gap-3">
          <p className="rounded-lg bg-amber px-3 py-2 text-xs text-amber-ink">Les réponses sont des brouillons générés par une IA simulée à partir des écrans que vous pouvez consulter. Rien n’est modifié sans vous.</p>
          {state && !state.enabled && <p role="status" className="rounded-lg bg-coral px-3 py-2 text-coral-ink">L’assistant IA est désactivé par l’administrateur.</p>}
          <ol role="log" aria-label="Conversation" className="grid flex-1 content-start gap-3 overflow-y-auto">
            {messages.length === 0 && (
              <li className="grid gap-2">
                <p className="text-muted-foreground">Posez une question sur vos données, ou essayez :</p>
                <span className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => <Button key={s} type="button" size="sm" variant="outline" disabled={!state?.enabled || pending} onClick={() => send(s)}>{s}</Button>)}
                </span>
              </li>
            )}
            {messages.map((m) => (
              <li key={m.id} className={m.role === "user" ? "justify-self-end rounded-lg bg-primary px-3 py-2 text-primary-foreground" : "grid gap-2 rounded-lg bg-muted/60 px-3 py-2"} data-role={m.role}>
                <span className="whitespace-pre-wrap">{m.content}</span>
                {m.role === "assistant" && m.sources.length > 0 && (
                  <span className="flex flex-wrap gap-2 text-xs text-muted-foreground">Source :{m.sources.map((s) => <Link key={s.href} href={s.href} className="font-bold underline" onClick={() => setOpen(false)}>{s.label}</Link>)}</span>
                )}
                {m.role === "assistant" && m.usageId && <AiFeedback usageId={m.usageId} initial={m.feedback} />}
              </li>
            ))}
            <li ref={end} aria-hidden />
          </ol>
          <FormError message={error} />
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(question); }}>
            <label htmlFor="assistant-question" className="sr-only">Votre question</label>
            <Input id="assistant-question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} placeholder="Votre question…" disabled={state ? !state.enabled : false} />
            <Button type="submit" disabled={pending || (state ? !state.enabled : false)}>{pending ? "…" : "Envoyer"}</Button>
          </form>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{state ? `${state.used} appel(s) sur ${state.limit} aujourd’hui` : ""}</span>
            {messages.length > 0 && <Button type="button" variant="link" size="sm" onClick={async () => { await aiCall("clear", {}); await refresh(); }}>Effacer l’historique</Button>}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
