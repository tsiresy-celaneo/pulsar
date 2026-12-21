CREATE TABLE "reporting" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"manager_id" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date
);
