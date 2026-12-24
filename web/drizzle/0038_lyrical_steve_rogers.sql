CREATE TABLE "objective" (
	"id" serial PRIMARY KEY NOT NULL,
	"metric" text NOT NULL,
	"year" integer NOT NULL,
	"target" double precision NOT NULL,
	"updated_by" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "objective_uq" ON "objective" USING btree ("metric","year");