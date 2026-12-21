CREATE TABLE "payment" (
	"id" serial PRIMARY KEY NOT NULL,
	"pre_invoice_id" integer NOT NULL,
	"paid_on" date NOT NULL,
	"amount_cents" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reminder" (
	"id" serial PRIMARY KEY NOT NULL,
	"pre_invoice_id" integer NOT NULL,
	"level" text NOT NULL,
	"sent_on" date NOT NULL
);
--> statement-breakpoint
ALTER TABLE "company" ADD COLUMN "payment_days" integer DEFAULT 45 NOT NULL;--> statement-breakpoint
ALTER TABLE "company" ADD COLUMN "payment_terms" text DEFAULT 'fin_de_mois_a' NOT NULL;--> statement-breakpoint
ALTER TABLE "company" ADD COLUMN "dunning_paused_until" date;--> statement-breakpoint
ALTER TABLE "company" ADD COLUMN "dunning_pause_reason" text;--> statement-breakpoint
ALTER TABLE "pre_invoice" ADD COLUMN "issued_on" date;--> statement-breakpoint
ALTER TABLE "pre_invoice" ADD COLUMN "due_on" date;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_pre_invoice_id_pre_invoice_id_fk" FOREIGN KEY ("pre_invoice_id") REFERENCES "public"."pre_invoice"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reminder" ADD CONSTRAINT "reminder_pre_invoice_id_pre_invoice_id_fk" FOREIGN KEY ("pre_invoice_id") REFERENCES "public"."pre_invoice"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "reminder_level_uq" ON "reminder" USING btree ("pre_invoice_id","level");