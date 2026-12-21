import { asc } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";

export const isEmployee = (u: { roles: string[]; active: boolean }) => u.active && u.roles.some((r) => r === "SAL" || r === "CSE");

export const listEmployees = async () => (await db.select().from(user).orderBy(asc(user.name))).filter(isEmployee);

export const isFreelance = (u: { roles: string[] }) => u.roles.includes("FRL");
