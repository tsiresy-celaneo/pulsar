CREATE TABLE "election" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"first_round_on" date NOT NULL,
	"second_round_on" date,
	"mandate_years" integer DEFAULT 4 NOT NULL,
	"proclaimed_on" date,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "election_candidate" (
	"id" serial PRIMARY KEY NOT NULL,
	"election_id" integer NOT NULL,
	"user_id" text NOT NULL,
	"college" text NOT NULL,
	"list_name" text NOT NULL,
	"outcome" text,
	"created_by" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "election_step" (
	"id" serial PRIMARY KEY NOT NULL,
	"election_id" integer NOT NULL,
	"kind" text NOT NULL,
	"label" text NOT NULL,
	"due_on" date NOT NULL,
	"done_on" date,
	"done_by" text,
	"file_name" text,
	"stored_name" text
);
--> statement-breakpoint
ALTER TABLE "election_candidate" ADD CONSTRAINT "election_candidate_election_id_election_id_fk" FOREIGN KEY ("election_id") REFERENCES "public"."election"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "election_step" ADD CONSTRAINT "election_step_election_id_election_id_fk" FOREIGN KEY ("election_id") REFERENCES "public"."election"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "election_candidate_uq" ON "election_candidate" USING btree ("election_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "election_step_uq" ON "election_step" USING btree ("election_id","kind");