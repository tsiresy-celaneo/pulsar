/** CSV lisible par Excel (point-virgule, UTF-8 avec BOM), sans formule exécutable. */
export function csv(rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    let s = String(value);
    // Un nombre signé (« -12,50 ») n'est pas une formule.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(s) && !/^-\d+(,\d+)?$/.test(s)) s = `'${s}`;
    return /[;"\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n");
}
