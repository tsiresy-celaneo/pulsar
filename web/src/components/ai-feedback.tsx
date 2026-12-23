"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Appel JSON de l'assistant : renvoie les données ou un message de refus lisible. */
export async function aiCall<T>(path: string, body?: unknown): Promise<{ data?: T; error?: string }> {
  const res = await fetch(`/api/assistant/${path}`, body === undefined ? undefined : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.error === "introuvable" ? "L’assistant n’est pas accessible avec votre profil." : data.error ?? "Erreur serveur." };
  return { data: data as T };
}

/** Retour d'information « utile / pas utile » sur une réponse ou un brouillon. */
export function AiFeedback({ usageId, initial = null }: { usageId: number; initial?: string | null }) {
  const [value, setValue] = useState<string | null>(initial);
  const [error, setError] = useState("");
  const send = async (next: "utile" | "pas_utile") => {
    const { error } = await aiCall("feedback", { usageId, value: next });
    setError(error ?? "");
    if (!error) setValue(next);
  };
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Retour d’information">
      <span className="text-xs text-muted-foreground">Cette réponse vous a-t-elle aidé ?</span>
      <Button type="button" size="sm" variant="outline" aria-pressed={value === "utile"} onClick={() => send("utile")}>Utile</Button>
      <Button type="button" size="sm" variant="outline" aria-pressed={value === "pas_utile"} onClick={() => send("pas_utile")}>Pas utile</Button>
      {value && <span role="status" className="text-xs text-green-ink">Merci pour votre retour.</span>}
      {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
    </div>
  );
}
