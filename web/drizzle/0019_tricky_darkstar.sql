CREATE TABLE "deadline" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"due_on" date NOT NULL,
	"done_by" text,
	"done_on" date
);
--> statement-breakpoint
CREATE TABLE "equipment" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"serial_number" text NOT NULL,
	"holder_id" text,
	"lent_on" date,
	"warranty_until" date,
	CONSTRAINT "equipment_serial_number_unique" UNIQUE("serial_number")
);
--> statement-breakpoint
CREATE TABLE "incident" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"title" text NOT NULL,
	"plan" text,
	"status" text DEFAULT 'ouvert' NOT NULL,
	"opened_on" date NOT NULL
);
--> statement-breakpoint
ALTER TABLE "incident" ADD CONSTRAINT "incident_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;