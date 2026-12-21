import { Pill } from "@/components/page-header";
import { STAGES, type Stage } from "@/domain/pipeline";

export const StagePill = ({ stage }: { stage: Stage }) => <Pill tone={STAGES[stage].tone}>{STAGES[stage].label}</Pill>;

export function Delay({ hours, late }: { hours: number | null; late: boolean }) {
  if (hours === null) return <span className="text-muted-foreground">—</span>;
  return <Pill tone={late ? "coral" : "slate"}>{hours} h ouvrées</Pill>;
}
