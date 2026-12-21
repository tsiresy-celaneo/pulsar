CREATE TABLE "candidate" (
	"id" serial PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"title" text NOT NULL,
	"email" text,
	"phone" text,
	"city" text,
	"skills" text[] DEFAULT '{}' NOT NULL,
	"target_rate" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "candidate_email_unique" UNIQUE("email"),
	CONSTRAINT "candidate_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE "positioning" (
	"id" serial PRIMARY KEY NOT NULL,
	"need_id" integer NOT NULL,
	"candidate_id" integer NOT NULL,
	"status" text DEFAULT 'propose' NOT NULL,
	"presented_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "positioning" ADD CONSTRAINT "positioning_need_id_need_id_fk" FOREIGN KEY ("need_id") REFERENCES "public"."need"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "positioning" ADD CONSTRAINT "positioning_candidate_id_candidate_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidate"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "positioning_need_candidate_uq" ON "positioning" USING btree ("need_id","candidate_id");