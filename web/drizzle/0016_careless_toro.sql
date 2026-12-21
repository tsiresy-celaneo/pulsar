CREATE TABLE "call_list" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"assignee_id" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead" (
	"id" serial PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"company_name" text NOT NULL,
	"phone" text,
	"email" text,
	"source" text NOT NULL,
	"message" text,
	"status" text DEFAULT 'a_traiter' NOT NULL,
	"received_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prospect" (
	"id" serial PRIMARY KEY NOT NULL,
	"list_id" integer NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"job_title" text,
	"company_name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"urgent" boolean DEFAULT false NOT NULL,
	"outcome" text,
	"calls" integer DEFAULT 0 NOT NULL,
	"last_call_at" timestamp,
	"notes" text
);
--> statement-breakpoint
ALTER TABLE "prospect" ADD CONSTRAINT "prospect_list_id_call_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."call_list"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "prospect_list_phone_uq" ON "prospect" USING btree ("list_id","phone");