CREATE TABLE "timesheet" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"month" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'brouillon' NOT NULL,
	"days" jsonb NOT NULL,
	"anomalies" text[] DEFAULT '{}' NOT NULL,
	"note" text,
	"submitted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "timesheet" ADD CONSTRAINT "timesheet_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "timesheet_version_uq" ON "timesheet" USING btree ("contract_id","month","version");