"use server";

import { requireAccess } from "@/lib/session";
import { searchSirene } from "@/sim/sirene";

export async function lookupSirene(query: string) {
  await requireAccess("societes", "write");
  return searchSirene(query);
}
