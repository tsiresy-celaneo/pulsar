CREATE TABLE "need" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"company_id" integer NOT NULL,
	"contact_id" integer NOT NULL,
	"owner_id" text NOT NULL,
	"received_at" timestamp NOT NULL,
	"channel" text NOT NULL,
	"description" text,
	"target_rate" integer NOT NULL,
	"months" integer NOT NULL,
	"positions" integer DEFAULT 1 NOT NULL,
	"exclusive" boolean DEFAULT false NOT NULL,
	"manual_stage" text DEFAULT 'recu' NOT NULL,
	"loss_reason" text
);
--> statement-breakpoint
ALTER TABLE "need" ADD CONSTRAINT "need_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "need" ADD CONSTRAINT "need_contact_id_contact_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contact"("id") ON DELETE no action ON UPDATE no action;