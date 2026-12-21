/** Simulateur de l'API Sirene de l'INSEE : entreprises fictives. */
export type SireneCompany = { siren: string; name: string; city: string };

const REGISTRY: SireneCompany[] = [
  { siren: "552100554", name: "Banque Arcadia", city: "Paris" },
  { siren: "380129866", name: "Groupe Hélios", city: "Lyon" },
  { siren: "441639465", name: "Énergies du Rhône", city: "Lyon" },
  { siren: "775665019", name: "Mutuelle des Hauts-de-Seine", city: "Nanterre" },
  { siren: "329883326", name: "Assurances Méridien", city: "Lille" },
  { siren: "602036444", name: "Laboratoires Vianor", city: "Toulouse" },
  { siren: "339012452", name: "Transports Ligériens", city: "Nantes" },
  { siren: "418166096", name: "Coopérative Agrinova", city: "Rennes" },
];

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export async function searchSirene(query: string): Promise<SireneCompany[]> {
  const q = fold(query.trim());
  if (q.length < 3) return [];
  return REGISTRY.filter((c) => fold(c.name).includes(q) || c.siren.startsWith(q.replace(/\s/g, "")));
}
