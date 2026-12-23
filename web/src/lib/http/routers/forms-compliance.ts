import { Hono } from "hono";
import { saveStaffRecord } from "@/domain/staff";
import { text } from "@/lib/action";
import type { AppEnv } from "../context";
import { form, num } from "../form";
import { access } from "../middleware";

/** Formulaires de conformité sociale : effectif, élections, espace CSE, registres, DAS2, clôtures. Droits AD et ADV. */
export const complianceForms = new Hono<AppEnv>()
  .post("/effectif/save", access("conformite", "write"), form(async (user, f) => {
    await saveStaffRecord(user.id, { userId: text(f, "userId"), jobTitle: text(f, "jobTitle"), contractType: text(f, "contractType"), fte: num(f, "fte"), college: text(f, "college"), entryOn: text(f, "entryOn"), exitOn: text(f, "exitOn") || null });
  }));
