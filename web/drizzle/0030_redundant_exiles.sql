CREATE TABLE "cse_meeting" (
	"id" serial PRIMARY KEY NOT NULL,
	"held_on" date NOT NULL,
	"kind" text DEFAULT 'ordinaire' NOT NULL,
	"place" text NOT NULL,
	"agenda" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cse_minutes" (
	"id" serial PRIMARY KEY NOT NULL,
	"meeting_id" integer NOT NULL,
	"file_name" text NOT NULL,
	"stored_name" text NOT NULL,
	"uploaded_by" text NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cse_minutes" ADD CONSTRAINT "cse_minutes_meeting_id_cse_meeting_id_fk" FOREIGN KEY ("meeting_id") REFERENCES "public"."cse_meeting"("id") ON DELETE no action ON UPDATE no action;