import { DomainError } from "@/domain/errors";
import { IntegrationError } from "./core";
import { connector } from "./runner";
import type { SireneCompany } from "./types";

export type { SireneCompany };

/** Recherche INSEE pour le métier : toute panne ou configuration manquante devient un refus lisible, jamais une erreur serveur. */
export async function searchCompanies(query: string): Promise<SireneCompany[]> {
  try {
    return await connector("insee").searchSiren(query);
  } catch (error) {
    if (error instanceof IntegrationError) throw new DomainError(`Base INSEE indisponible : ${error.message}`);
    throw error;
  }
}
