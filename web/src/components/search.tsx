import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Search({ q }: { q: string }) {
  return (
    <form className="mb-3 flex max-w-sm gap-2">
      <Input name="q" defaultValue={q} aria-label="Rechercher" placeholder="Rechercher" />
      <Button variant="outline">Rechercher</Button>
    </form>
  );
}
