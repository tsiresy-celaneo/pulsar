CREATE TABLE "document" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"issued_on" date NOT NULL,
	"expires_on" date,
	"file_name" text NOT NULL,
	"stored_name" text NOT NULL,
	"status" text DEFAULT 'recue' NOT NULL,
	"refusal_reason" text,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "employee" (
	"user_id" text PRIMARY KEY NOT NULL,
	"nationality" text DEFAULT 'France' NOT NULL,
	"waiver_until" date,
	"waiver_reason" text
);
