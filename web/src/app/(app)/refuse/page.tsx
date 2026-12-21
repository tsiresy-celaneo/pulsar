import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Denied() {
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <h1 className="text-[22px] font-extrabold">Cette page n’est pas dans votre périmètre</h1>
      <p className="my-3 text-muted-foreground">Si vous en avez besoin, demandez l’ajout d’un rôle à un administrateur.</p>
      <Button asChild><Link href="/">Revenir à Ma journée</Link></Button>
    </div>
  );
}
