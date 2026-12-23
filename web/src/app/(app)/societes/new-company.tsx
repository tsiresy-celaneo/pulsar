"use client";

import { useState } from "react";
import { ActionForm } from "@/components/action-form";
import { Field, SelectField } from "@/components/field";
import { Button } from "@/components/ui/button";
import type { SireneCompany } from "@/integrations/insee";
import { lookupSirene } from "./lookup";

export function NewCompany() {
  const [foreign, setForeign] = useState(false);
  const [results, setResults] = useState<SireneCompany[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  return (
    <ActionForm action="societes/addCompany" submit="Créer la société">
      <label className="col-span-full flex items-center gap-2">
        <input type="checkbox" name="foreign" className="size-4 accent-primary" checked={foreign} onChange={(e) => setForeign(e.target.checked)} />
        Société étrangère (hors France)
      </label>
      {foreign ? (
        <>
          <Field label="Raison sociale" name="name" required />
          <Field label="Pays" name="country" required />
          <Field label="Numéro d’identification" name="foreignId" required />
        </>
      ) : (
        <>
          <div className="flex items-end gap-2">
            <Field label="Rechercher dans la base INSEE" name="query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom ou SIREN" />
            <Button type="button" variant="outline" onClick={async () => { const found = await lookupSirene(query); setResults(found.results); setError(found.error ?? ""); }}>Rechercher</Button>
          </div>
          {results && results.length > 0 ? (
            <SelectField label="Résultat INSEE" name="siren" options={results.map((r) => [r.siren, `${r.name} · ${r.siren} · ${r.city}`])} />
          ) : (
            <p className="self-end text-muted-foreground">{error || (results ? "Aucun résultat." : "3 caractères minimum.")}</p>
          )}
        </>
      )}
      <Field label="Domaine email" name="domain" placeholder="exemple.fr" />
    </ActionForm>
  );
}
