"use server";

import { DomainError } from "@/domain/errors";
import { searchCompanies, type SireneCompany } from "@/integrations/insee";
import { requireAccess } from "@/lib/session";

/** Résultats de la recherche INSEE, ou le motif lisible de l'indisponibilité. */
export async function lookupSirene(query: string): Promise<{ results: SireneCompany[]; error?: string }> {
  await requireAccess("societes", "write");
  try {
    return { results: await searchCompanies(query) };
  } catch (error) {
    if (error instanceof DomainError) return { results: [], error: error.message };
    throw error;
  }
}
