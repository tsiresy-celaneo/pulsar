ALTER TABLE "commission" ADD COLUMN "payroll_entry_id" integer;--> statement-breakpoint
ALTER TABLE "payroll_entry" ADD COLUMN "commission_cents" integer DEFAULT 0 NOT NULL;