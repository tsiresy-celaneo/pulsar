/** Mini-courbe SVG sans dépendance ; les périodes sans donnée interrompent le tracé. */
export function Spark({ values, label }: { values: (number | null)[]; label: string }) {
  const W = 120, H = 32, PAD = 3;
  const known = values.filter((v): v is number => v !== null);
  if (known.length < 1) return <p className="text-xs text-muted-foreground">Pas assez de données pour une courbe.</p>;
  const min = Math.min(...known), max = Math.max(...known);
  const last = values.length - 1;
  const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (values.length - 1);
  const y = (v: number) => (max === min ? H / 2 : H - PAD - ((v - min) / (max - min)) * (H - 2 * PAD));
  const segments: [number, number][][] = [];
  values.forEach((v, i) => {
    if (v === null) return segments.push([]);
    if (!segments.length) segments.push([]);
    segments.at(-1)!.push([x(i), y(v)]);
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-8 w-full max-w-[120px] text-green-ink">
      {segments.filter((s) => s.length > 1).map((s, i) => <polyline key={i} points={s.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />)}
      {/* Point plein pour la période choisie et pour tout point isolé. */}
      {values.map((v, i) => v !== null && (i === last || (values[i - 1] ?? null) === null && (values[i + 1] ?? null) === null) && <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill="currentColor" />)}
    </svg>
  );
}
