import Link from "next/link";
import { Button } from "@/components/ui/button";
import { monthLabel, shiftMonth } from "@/lib/timesheet-status";

export function MonthNav({ path, month, current }: { path: string; month: string; current: string }) {
  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="outline" size="sm"><Link href={`${path}?mois=${shiftMonth(month, -1)}`}>Mois précédent</Link></Button>
      <b className="capitalize">{monthLabel(month)}</b>
      {month < current && <Button asChild variant="outline" size="sm"><Link href={`${path}?mois=${shiftMonth(month, 1)}`}>Mois suivant</Link></Button>}
    </div>
  );
}
