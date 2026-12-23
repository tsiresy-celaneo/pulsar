CREATE TABLE "candidate_link" (
	"id" serial PRIMARY KEY NOT NULL,
	"candidate_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"used_at" timestamp,
	CONSTRAINT "candidate_link_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "candidate_skill" (
	"id" serial PRIMARY KEY NOT NULL,
	"candidate_id" integer NOT NULL,
	"tag" text NOT NULL,
	"level" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "need_skill" (
	"id" serial PRIMARY KEY NOT NULL,
	"need_id" integer NOT NULL,
	"tag" text NOT NULL,
	"min_level" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "candidate" ADD COLUMN "summary" text;--> statement-breakpoint
ALTER TABLE "candidate_link" ADD CONSTRAINT "candidate_link_candidate_id_candidate_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidate_skill" ADD CONSTRAINT "candidate_skill_candidate_id_candidate_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "need_skill" ADD CONSTRAINT "need_skill_need_id_need_id_fk" FOREIGN KEY ("need_id") REFERENCES "public"."need"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "candidate_skill_unique" ON "candidate_skill" USING btree ("candidate_id","tag");--> statement-breakpoint
CREATE UNIQUE INDEX "need_skill_unique" ON "need_skill" USING btree ("need_id","tag");--> statement-breakpoint
INSERT INTO "candidate_skill" ("candidate_id", "tag", "level") SELECT DISTINCT c."id", s, 2 FROM "candidate" c, unnest(c."skills") AS s ON CONFLICT DO NOTHING;
