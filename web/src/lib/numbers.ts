/** Nombre à la française, deux décimales au plus (46,4). */
export const formatNumber = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
