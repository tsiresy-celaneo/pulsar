import { requireUser } from "@/lib/session";

export default async function Home() {
  const user = await requireUser();
  return <h1 className="p-8 text-3xl font-extrabold">Bonjour {user.name.split(" ")[0]}</h1>;
}
