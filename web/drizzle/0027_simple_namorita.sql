CREATE TABLE "onboarding" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"arrival_on" date NOT NULL,
	"manager_id" text,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"completed_on" date,
	CONSTRAINT "onboarding_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "onboarding_step" (
	"id" serial PRIMARY KEY NOT NULL,
	"onboarding_id" integer NOT NULL,
	"position" integer NOT NULL,
	"label" text NOT NULL,
	"owner" text NOT NULL,
	"due_on" date NOT NULL,
	"blocking" boolean NOT NULL,
	"link" text,
	"status" text DEFAULT 'a_faire' NOT NULL,
	"done_on" date,
	"done_by" text
);
--> statement-breakpoint
CREATE TABLE "onboarding_template_step" (
	"position" integer PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"owner" text NOT NULL,
	"due_offset_days" integer NOT NULL,
	"blocking" boolean NOT NULL,
	"link" text
);
--> statement-breakpoint
ALTER TABLE "onboarding_step" ADD CONSTRAINT "onboarding_step_onboarding_id_onboarding_id_fk" FOREIGN KEY ("onboarding_id") REFERENCES "public"."onboarding"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "onboarding_step_uq" ON "onboarding_step" USING btree ("onboarding_id","position");