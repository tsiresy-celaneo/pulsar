CREATE TABLE "leave" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"status" text DEFAULT 'demande' NOT NULL,
	"refusal_reason" text,
	"decided_by" text,
	"decided_at" timestamp,
	"stored_name" text,
	"reported_at" timestamp
);
