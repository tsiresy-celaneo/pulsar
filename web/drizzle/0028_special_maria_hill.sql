CREATE TABLE "staff_record" (
	"user_id" text PRIMARY KEY NOT NULL,
	"job_title" text NOT NULL,
	"contract_type" text NOT NULL,
	"fte" integer DEFAULT 100 NOT NULL,
	"college" text DEFAULT 'etam' NOT NULL,
	"entry_on" date NOT NULL,
	"exit_on" date,
	"updated_by" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
