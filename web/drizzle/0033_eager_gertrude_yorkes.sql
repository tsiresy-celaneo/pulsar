CREATE TABLE "close_check" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"period" text NOT NULL,
	"key" text NOT NULL,
	"done_by" text NOT NULL,
	"done_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "period_close" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"period" text NOT NULL,
	"closed" boolean DEFAULT true NOT NULL,
	"closed_by" text NOT NULL,
	"closed_at" timestamp DEFAULT now() NOT NULL,
	"reopened_by" text,
	"reopened_at" timestamp,
	"reopen_reason" text
);
--> statement-breakpoint
CREATE UNIQUE INDEX "close_check_uq" ON "close_check" USING btree ("kind","period","key");--> statement-breakpoint
CREATE UNIQUE INDEX "period_close_uq" ON "period_close" USING btree ("kind","period");