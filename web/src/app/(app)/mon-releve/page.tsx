import { Sheet } from "@/components/sheet";
import { requireAccess } from "@/lib/session";

export default async function MyActivityReport({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  const user = await requireAccess("portail");
  return <Sheet user={user} month={(await searchParams).mois} freelance />;
}
