import { DomainError } from "@/domain/errors";

/** Traduit un refus métier en message de formulaire ; "" = succès. Les autres erreurs remontent. */
export async function formResult(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
    return "";
  } catch (error) {
    if (error instanceof DomainError) return error.message;
    throw error;
  }
}

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
