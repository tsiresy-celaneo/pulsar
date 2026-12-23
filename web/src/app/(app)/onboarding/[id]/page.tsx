import { notFound } from "next/navigation";
import { Block } from "@/components/data-table";
import { OnboardingSteps } from "@/components/onboarding-steps";
import { PageHeader, Pill } from "@/components/page-header";
import { onboardingDetail } from "@/domain/onboarding";
import { STATUS_LABEL } from "@/domain/onboarding-rules";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function OnboardingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  const ob = Number.isInteger(id) ? await onboardingDetail(user, id) : null;
  if (!ob) notFound();
  return (
    <>
      <PageHeader eyebrow="Onboarding" title={ob.person} sub={`Arrivée le ${formatDate(ob.arrivalOn)}${ob.manager ? ` · Manager : ${ob.manager}` : ""}`}>
        <Pill tone="slate">{STATUS_LABEL[ob.status]}</Pill>
        <Pill tone="sky">{ob.progress.done}/{ob.progress.total} · {ob.progress.percent} %</Pill>
      </PageHeader>
      <Block><OnboardingSteps ob={ob} viewer={user} /></Block>
    </>
  );
}
