import type { SessionUser } from "./session";

/** RG-SEC-05 : l'avant-vente ne voit aucun montant. */
export const seesAmounts = (user: Pick<SessionUser, "roles">) => user.roles.some((r) => r !== "AV");
