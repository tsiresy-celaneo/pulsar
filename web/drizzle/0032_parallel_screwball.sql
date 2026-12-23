CREATE TABLE "third_party_payment" (
	"id" serial PRIMARY KEY NOT NULL,
	"beneficiary" text NOT NULL,
	"siret" text,
	"nature" text NOT NULL,
	"paid_on" date NOT NULL,
	"amount_cents" integer NOT NULL,
	"reference" text,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
