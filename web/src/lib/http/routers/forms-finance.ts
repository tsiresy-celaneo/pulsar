import { Hono } from "hono";
import { reconcile } from "@/domain/billing";
import { createPlan, validateCommission } from "@/domain/commissions";
import { addFixedCharge, removeFixedCharge, saveBudget } from "@/domain/budget";
import { POSTS } from "@/domain/budget-rules";
import { closeRectification, markEntered } from "@/domain/payroll";
import { pauseDunning, recordPayment, runDunning } from "@/domain/receivables";
import { text } from "@/lib/action";
import type { AppEnv } from "../context";
import { form, num } from "../form";
import { access } from "../middleware";

/** Formulaires financiers : facturation, relances, paie, plans de variable. */
export const financeForms = new Hono<AppEnv>()
  .post("/facturation/reconcile", access("facturation", "write"), form(async (user, f) => {
    await reconcile(user.id, num(f, "id"), text(f, "number"), Number(f.get("amount") || Number.NaN));
  }))
  .post("/factures/pay", access("facturation", "write"), form(async (user, f) => {
    await recordPayment(user.id, num(f, "id"), text(f, "paidOn"), Math.round(Number(text(f, "amount").replace(",", ".")) * 100));
  }))
  .post("/factures/pause", access("facturation", "write"), form(async (user, f) => {
    await pauseDunning(user.id, num(f, "companyId"), text(f, "until"), text(f, "reason"));
  }))
  .post("/factures/remind", access("facturation", "write"), form(async () => { await runDunning(); }))
  .post("/paie/enter", access("paie", "write"), form(async (user, f) => { await markEntered(user.id, text(f, "userId"), text(f, "month")); }))
  .post("/paie/rectified", access("paie", "write"), form(async (user, f) => { await closeRectification(user.id, num(f, "id")); }))
  .post("/budget/save", access("budget", "write"), form(async (user, f) => {
    const cells = POSTS.flatMap((p) => Array.from({ length: 12 }, (_, i) => ({ post: p.key as string, month: i + 1, raw: text(f, `${p.key}_${i + 1}`) })));
    await saveBudget(user.id, num(f, "year"), cells);
  }))
  .post("/budget/addCharge", access("budget", "write"), form(async (user, f) => {
    await addFixedCharge(user.id, { label: text(f, "label"), amount: text(f, "amount"), fromMonth: text(f, "fromMonth"), toMonth: text(f, "toMonth") });
  }))
  .post("/budget/removeCharge", access("budget", "write"), form(async (user, f) => { await removeFixedCharge(user.id, num(f, "id")); }))
  .post("/plans-variable/add", access("plans-variable", "write"), form(async (user, f) => {
    await createPlan(user.id, { userId: text(f, "userId"), startDate: text(f, "startDate"), minMargin: Number(f.get("minMargin") || 0), tiers: text(f, "tiers") });
  }))
  .post("/plans-variable/validate", access("plans-variable", "write"), form(async (user, f) => { await validateCommission(user, num(f, "id")); }));
