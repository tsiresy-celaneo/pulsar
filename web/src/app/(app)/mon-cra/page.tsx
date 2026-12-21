import { Sheet } from "@/components/sheet";
import { requireAccess } from "@/lib/session";

export default async function MyTimesheet({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  const user = await requireAccess("mon-cra");
  return <Sheet user={user} month={(await searchParams).mois} />;
}
