CREATE TABLE "budget_line" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" integer NOT NULL,
	"post" text NOT NULL,
	"month" integer NOT NULL,
	"amount_cents" integer NOT NULL,
	"updated_by" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fixed_charge" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"from_month" text NOT NULL,
	"to_month" text,
	"created_by" text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "budget_line_uq" ON "budget_line" USING btree ("year","post","month");