CREATE TABLE "payroll_entry" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"month" text NOT NULL,
	"vouchers" integer NOT NULL,
	"expenses_cents" integer NOT NULL,
	"entered_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rectification" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"month" text NOT NULL,
	"kind" text NOT NULL,
	"delta" real NOT NULL,
	"status" text DEFAULT 'a_faire' NOT NULL,
	"done_by" text
);
--> statement-breakpoint
CREATE UNIQUE INDEX "payroll_entry_uq" ON "payroll_entry" USING btree ("user_id","month");