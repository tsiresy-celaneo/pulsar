import { Hono } from "hono";
import { completeCandidateProfile } from "@/domain/candidate-links";
import { text } from "@/lib/action";
import type { AppEnv } from "../context";
import { form } from "../form";
import { sameOrigin } from "../middleware";

/** Routes sans session : chacune se limite à ce que son jeton à usage unique autorise. */
export const publicForms = new Hono<AppEnv>()
  .use("*", sameOrigin())
  .post("/candidat", form(async (_user, f) => {
    await completeCandidateProfile(text(f, "token"), {
      phone: text(f, "phone"), city: text(f, "city"), summary: text(f, "summary"),
      skills: text(f, "skills"), targetRate: Number(f.get("targetRate")) || undefined,
    });
    return { redirect: "/candidat/merci" };
  }));
