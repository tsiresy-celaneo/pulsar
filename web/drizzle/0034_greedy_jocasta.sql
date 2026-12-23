CREATE TABLE "control_export" (
	"id" serial PRIMARY KEY NOT NULL,
	"requested_by" text NOT NULL,
	"authority" text NOT NULL,
	"reference" text NOT NULL,
	"year" integer NOT NULL,
	"items" jsonb NOT NULL,
	"file_count" integer NOT NULL,
	"size_bytes" integer NOT NULL,
	"sha256" text NOT NULL,
	"stored_name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
