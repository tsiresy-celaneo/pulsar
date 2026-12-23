import { Block } from "@/components/data-table";
import { OnboardingSteps } from "@/components/onboarding-steps";
import { PageHeader, Pill } from "@/components/page-header";
import { myOnboarding } from "@/domain/onboarding";
import { STATUS_LABEL } from "@/domain/onboarding-rules";
import { formatDate } from "@/lib/format";
import { requireAccess } from "@/lib/session";

export default async function MyOnboardingPage() {
  const user = await requireAccess("mon-cra");
  const ob = await myOnboarding(user.id);
  if (!ob) return (<><PageHeader eyebrow="Mon espace" title="Mon onboarding" /><p className="text-muted-foreground">Aucun onboarding en cours.</p></>);
  return (
    <>
      <PageHeader eyebrow="Mon espace" title="Mon onboarding" sub={`Arrivée le ${formatDate(ob.arrivalOn)}. Les étapes dont vous êtes responsable portent un bouton.`}>
        <Pill tone="slate">{STATUS_LABEL[ob.status]}</Pill>
        <Pill tone="sky">{ob.progress.done}/{ob.progress.total} · {ob.progress.percent} %</Pill>
      </PageHeader>
      <Block><OnboardingSteps ob={ob} viewer={user} /></Block>
    </>
  );
}
