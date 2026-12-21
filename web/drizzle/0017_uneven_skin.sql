CREATE TABLE "commission" (
	"id" serial PRIMARY KEY NOT NULL,
	"pre_invoice_id" integer NOT NULL,
	"user_id" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"validated_by" text NOT NULL,
	"validated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "commission_pre_invoice_id_unique" UNIQUE("pre_invoice_id")
);
--> statement-breakpoint
CREATE TABLE "commission_plan" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"start_date" date NOT NULL,
	"min_margin" real DEFAULT 0 NOT NULL,
	"tiers" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "commission" ADD CONSTRAINT "commission_pre_invoice_id_pre_invoice_id_fk" FOREIGN KEY ("pre_invoice_id") REFERENCES "public"."pre_invoice"("id") ON DELETE no action ON UPDATE no action;