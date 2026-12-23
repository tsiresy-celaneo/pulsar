CREATE TABLE "milestone" (
	"id" serial PRIMARY KEY NOT NULL,
	"deal_id" integer NOT NULL,
	"label" text NOT NULL,
	"amount" integer NOT NULL,
	"due_on" date NOT NULL,
	"status" text DEFAULT 'prevu' NOT NULL,
	"reached_on" date
);
--> statement-breakpoint
CREATE TABLE "solution_incident" (
	"id" serial PRIMARY KEY NOT NULL,
	"deal_id" integer NOT NULL,
	"title" text NOT NULL,
	"plan" text,
	"status" text DEFAULT 'ouvert' NOT NULL,
	"opened_on" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "solution_invoice" (
	"id" serial PRIMARY KEY NOT NULL,
	"milestone_id" integer NOT NULL,
	"number" text NOT NULL,
	"issued_on" date NOT NULL,
	"due_on" date NOT NULL,
	"amount" integer NOT NULL,
	"paid_on" date,
	CONSTRAINT "solution_invoice_milestone_id_unique" UNIQUE("milestone_id"),
	CONSTRAINT "solution_invoice_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "start_on" date;--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "end_on" date;--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "payment_days" integer DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE "deal" ADD COLUMN "scope_note" text;--> statement-breakpoint
ALTER TABLE "milestone" ADD CONSTRAINT "milestone_deal_id_deal_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."deal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "solution_incident" ADD CONSTRAINT "solution_incident_deal_id_deal_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."deal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "solution_invoice" ADD CONSTRAINT "solution_invoice_milestone_id_milestone_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."milestone"("id") ON DELETE no action ON UPDATE no action;