CREATE TABLE "company_document" (
	"id" serial PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"issued_on" date NOT NULL,
	"expires_on" date,
	"file_name" text NOT NULL,
	"stored_name" text NOT NULL,
	"uploaded_by" text NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);
