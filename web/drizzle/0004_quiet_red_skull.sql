CREATE TABLE "amendment" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"rank" integer NOT NULL,
	"effective_date" date NOT NULL,
	"rate" integer,
	"end_date" date,
	"cap_days" integer,
	"status" text DEFAULT 'prevu' NOT NULL,
	"created_by" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contract" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" text NOT NULL,
	"positioning_id" integer NOT NULL,
	"company_id" integer NOT NULL,
	"consultant_id" text,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"rate" integer NOT NULL,
	"cap_days" integer,
	"status" text DEFAULT 'brouillon' NOT NULL,
	"signed_on" date,
	"questionnaire_ok" boolean DEFAULT false NOT NULL,
	CONSTRAINT "contract_number_unique" UNIQUE("number"),
	CONSTRAINT "contract_positioning_id_unique" UNIQUE("positioning_id")
);
--> statement-breakpoint
ALTER TABLE "amendment" ADD CONSTRAINT "amendment_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract" ADD CONSTRAINT "contract_positioning_id_positioning_id_fk" FOREIGN KEY ("positioning_id") REFERENCES "public"."positioning"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contract" ADD CONSTRAINT "contract_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "amendment_rank_uq" ON "amendment" USING btree ("contract_id","rank");