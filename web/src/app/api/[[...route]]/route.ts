import { app } from "@/lib/http/app";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Hono 5 est un simple gestionnaire fetch : aucun adaptateur nécessaire.
const handler = (request: Request) => app.fetch(request);
export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
