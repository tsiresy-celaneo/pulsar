"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AiFeedback, aiCall } from "@/components/ai-feedback";
import { FormError } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Draft = { usageId: number; text: string; tags?: string; sources: { label: string; href: string }[] };

/**
 * Fonction IA ciblée (résumé, relance, tags, suggestion de réponse). Le résultat est un BROUILLON affiché à part,
 * à relire et à copier : rien n'est appliqué à la fiche. Avec `textLabel`, l'utilisateur colle d'abord un texte (CV).
 */
export function AiAction({ request, label, textLabel }: { request: Record<string, unknown>; label: string; textLabel?: string }) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const run = async () => {
    setPending(true);
    setCopied(false);
    const { data, error } = await aiCall<Draft>("run", textLabel ? { ...request, text } : request);
    setPending(false);
    setError(error ?? "");
    setDraft(data ?? null);
  };
  return (
    <div className="grid gap-3">
      {textLabel && (
        <div className="grid gap-1.5">
          <Label htmlFor={`ai-text-${String(request.task)}`}>{textLabel}</Label>
          <Textarea id={`ai-text-${String(request.task)}`} rows={5} value={text} onChange={(e) => setText(e.target.value)} maxLength={8000} />
        </div>
      )}
      <Button type="button" variant="outline" className="justify-self-start" disabled={pending} onClick={run}><Sparkles aria-hidden />{pending ? "Rédaction…" : label}</Button>
      <FormError message={error} />
      {draft && (
        <section aria-label="Brouillon IA" className="grid gap-2 rounded-lg border border-dashed border-input bg-muted/40 p-3">
          <p className="text-xs font-extrabold tracking-widest text-amber-ink uppercase">Brouillon IA simulé · à relire, rien n’est appliqué</p>
          <p className="whitespace-pre-wrap" data-testid="ai-draft">{draft.text}</p>
          {draft.tags && <p className="rounded-md bg-card px-2 py-1 font-mono text-sm" data-testid="ai-tags">{draft.tags}</p>}
          {draft.sources.length > 0 && <p className="text-xs text-muted-foreground">Source : {draft.sources.map((s) => <Link key={s.href} className="font-bold underline" href={s.href}>{s.label}</Link>)}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" size="sm" variant="outline" onClick={async () => { await navigator.clipboard?.writeText(draft.tags || draft.text).catch(() => {}); setCopied(true); }}>{copied ? "Copié" : "Copier"}</Button>
            <AiFeedback key={draft.usageId} usageId={draft.usageId} />
          </div>
        </section>
      )}
    </div>
  );
}
