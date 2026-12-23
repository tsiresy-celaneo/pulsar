/** Nom du paramètre d'adresse qui porte l'onglet actif. */
export const TAB_PARAM = "onglet";

/** Onglet à afficher : celui demandé s'il existe, sinon le premier. */
export function resolveTab(keys: string[], asked: string | null | undefined): string {
  return asked && keys.includes(asked) ? asked : keys[0];
}

/** Onglet visé par une touche de navigation (flèches, début, fin), ou null si la touche ne navigue pas. */
export function tabForKey(keys: string[], current: string, key: string): string | null {
  const i = Math.max(0, keys.indexOf(current));
  if (key === "ArrowRight" || key === "ArrowDown") return keys[(i + 1) % keys.length];
  if (key === "ArrowLeft" || key === "ArrowUp") return keys[(i - 1 + keys.length) % keys.length];
  if (key === "Home") return keys[0];
  if (key === "End") return keys[keys.length - 1];
  return null;
}

/** Query string avec l'onglet choisi, les autres paramètres conservés ; le premier onglet n'écrit rien. */
export function withTab(search: string, first: string, key: string): string {
  const params = new URLSearchParams(search);
  if (key === first) params.delete(TAB_PARAM);
  else params.set(TAB_PARAM, key);
  const text = params.toString();
  return text ? `?${text}` : "";
}
