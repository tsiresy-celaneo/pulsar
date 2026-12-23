import { hc } from "hono/client";
import type { AppType } from "./app";

/** Client typé de l'API : `rpc.societes.$get()`, `rpc.societes[":id"].$get({ param: { id } })`. */
export const rpc = hc<AppType>(typeof window !== "undefined" ? window.location.origin : (process.env.BETTER_AUTH_URL ?? "http://localhost:3100")).api;
