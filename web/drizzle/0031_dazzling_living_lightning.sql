CREATE TABLE "formal_notice" (
	"id" serial PRIMARY KEY NOT NULL,
	"authority" text NOT NULL,
	"received_on" date NOT NULL,
	"subject" text NOT NULL,
	"deadline_on" date NOT NULL,
	"responded_on" date,
	"response" text,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "work_accident" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"occurred_on" date NOT NULL,
	"place" text NOT NULL,
	"description" text NOT NULL,
	"days_off" integer DEFAULT 0 NOT NULL,
	"declared_on" date,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
