CREATE TABLE "purchase_order" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"month" text NOT NULL,
	"days" real NOT NULL,
	"amount_cents" integer NOT NULL,
	"invoice_number" text,
	"invoice_cents" integer,
	"paid_on" date
);
--> statement-breakpoint
CREATE TABLE "supplier" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"siret" text NOT NULL,
	"iban" text NOT NULL,
	"user_id" text NOT NULL,
	CONSTRAINT "supplier_siret_unique" UNIQUE("siret"),
	CONSTRAINT "supplier_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "supplier_contract" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"supplier_id" integer NOT NULL,
	"buy_rate" integer NOT NULL,
	"pay_when_paid" boolean DEFAULT false NOT NULL,
	CONSTRAINT "supplier_contract_contract_id_unique" UNIQUE("contract_id")
);
--> statement-breakpoint
CREATE TABLE "vigilance" (
	"id" serial PRIMARY KEY NOT NULL,
	"supplier_id" integer NOT NULL,
	"type" text NOT NULL,
	"issued_on" date NOT NULL,
	"verification_code" text,
	"verified" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "purchase_order" ADD CONSTRAINT "purchase_order_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_contract" ADD CONSTRAINT "supplier_contract_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supplier_contract" ADD CONSTRAINT "supplier_contract_supplier_id_supplier_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."supplier"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vigilance" ADD CONSTRAINT "vigilance_supplier_id_supplier_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."supplier"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "purchase_order_uq" ON "purchase_order" USING btree ("contract_id","month");