CREATE TABLE "extension_token" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"label" text NOT NULL,
	"prefix" text NOT NULL,
	"token_hash" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"revoked_at" timestamp,
	"last_used_at" timestamp,
	CONSTRAINT "extension_token_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
ALTER TABLE "candidate" ADD COLUMN "profile_url" text;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "profile_url" text;--> statement-breakpoint
ALTER TABLE "lead" ADD COLUMN "profile_url" text;