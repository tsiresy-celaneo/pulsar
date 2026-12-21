CREATE TABLE "deal" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"company_id" integer NOT NULL,
	"contact_id" integer NOT NULL,
	"owner_id" text NOT NULL,
	"offer_id" integer,
	"amount" integer NOT NULL,
	"discount" integer DEFAULT 0 NOT NULL,
	"discount_approved_by" text,
	"pain" text,
	"stage" text DEFAULT 'rdv' NOT NULL,
	"loss_reason" text,
	"code" text,
	"signed_on" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "deal_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "offer" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"floor_price" integer NOT NULL,
	"target_price" integer NOT NULL,
	CONSTRAINT "offer_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "deal" ADD CONSTRAINT "deal_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deal" ADD CONSTRAINT "deal_contact_id_contact_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contact"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deal" ADD CONSTRAINT "deal_offer_id_offer_id_fk" FOREIGN KEY ("offer_id") REFERENCES "public"."offer"("id") ON DELETE no action ON UPDATE no action;