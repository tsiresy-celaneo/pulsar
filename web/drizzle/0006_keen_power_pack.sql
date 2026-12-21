CREATE TABLE "adjustment" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"source_month" text NOT NULL,
	"days" real NOT NULL,
	"amount" integer NOT NULL,
	"applied_to" integer
);
--> statement-breakpoint
CREATE TABLE "pre_invoice" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"month" text NOT NULL,
	"lines" jsonb NOT NULL,
	"total" integer NOT NULL,
	"lost_days" real DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'prete' NOT NULL,
	"pennylane_number" text,
	"pennylane_amount" integer
);
--> statement-breakpoint
ALTER TABLE "adjustment" ADD CONSTRAINT "adjustment_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adjustment" ADD CONSTRAINT "adjustment_applied_to_pre_invoice_id_fk" FOREIGN KEY ("applied_to") REFERENCES "public"."pre_invoice"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pre_invoice" ADD CONSTRAINT "pre_invoice_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "pre_invoice_month_uq" ON "pre_invoice" USING btree ("contract_id","month");