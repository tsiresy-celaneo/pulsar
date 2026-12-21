CREATE TABLE "expense" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"contract_id" integer,
	"spent_on" date NOT NULL,
	"category" text NOT NULL,
	"ttc_cents" integer NOT NULL,
	"vat_cents" integer NOT NULL,
	"km" integer,
	"stored_name" text,
	"billable" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'soumise' NOT NULL,
	"refusal_reason" text,
	"decided_by" text,
	"pre_invoice_id" integer
);
--> statement-breakpoint
ALTER TABLE "pre_invoice" ALTER COLUMN "pennylane_amount" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "contract" ADD COLUMN "expenses_billable" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "pre_invoice" ADD COLUMN "expenses_cents" integer DEFAULT 0 NOT NULL;