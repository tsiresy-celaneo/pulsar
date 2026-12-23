CREATE TABLE "aircall_call" (
	"id" serial PRIMARY KEY NOT NULL,
	"prospect_id" integer NOT NULL,
	"external_id" text NOT NULL,
	"started_at" text NOT NULL,
	"duration_sec" integer NOT NULL,
	"direction" text NOT NULL,
	"answered" boolean NOT NULL,
	"imported_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "aircall_call_external_id_unique" UNIQUE("external_id")
);
--> statement-breakpoint
CREATE TABLE "integration_call" (
	"id" serial PRIMARY KEY NOT NULL,
	"at" timestamp DEFAULT now() NOT NULL,
	"service" text NOT NULL,
	"operation" text NOT NULL,
	"provider" text NOT NULL,
	"status" text NOT NULL,
	"duration_ms" integer NOT NULL,
	"error" text,
	"ref" text
);
--> statement-breakpoint
CREATE TABLE "integration_outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"service" text NOT NULL,
	"operation" text NOT NULL,
	"payload" jsonb NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text DEFAULT 'a_renvoyer' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"ref" text,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "integration_outbox_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "lemlist_push" (
	"id" serial PRIMARY KEY NOT NULL,
	"list_id" integer NOT NULL,
	"sequence_id" text NOT NULL,
	"sequence_name" text NOT NULL,
	"added" integer NOT NULL,
	"skipped" integer NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meeting_report" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_id" integer NOT NULL,
	"need_id" integer,
	"meeting_ref" text NOT NULL,
	"title" text NOT NULL,
	"held_at" text NOT NULL,
	"summary" text NOT NULL,
	"action_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "signature_request" (
	"id" serial PRIMARY KEY NOT NULL,
	"contract_id" integer NOT NULL,
	"amendment_id" integer,
	"document_name" text NOT NULL,
	"signer_name" text NOT NULL,
	"signer_email" text NOT NULL,
	"request_id" text,
	"status" text DEFAULT 'a_envoyer' NOT NULL,
	"idempotency_key" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "signature_request_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "webhook_event" (
	"id" serial PRIMARY KEY NOT NULL,
	"service" text NOT NULL,
	"event_id" text NOT NULL,
	"type" text NOT NULL,
	"received_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "aircall_call" ADD CONSTRAINT "aircall_call_prospect_id_prospect_id_fk" FOREIGN KEY ("prospect_id") REFERENCES "public"."prospect"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lemlist_push" ADD CONSTRAINT "lemlist_push_list_id_call_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."call_list"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting_report" ADD CONSTRAINT "meeting_report_company_id_company_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."company"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting_report" ADD CONSTRAINT "meeting_report_need_id_need_id_fk" FOREIGN KEY ("need_id") REFERENCES "public"."need"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signature_request" ADD CONSTRAINT "signature_request_contract_id_contract_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."contract"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signature_request" ADD CONSTRAINT "signature_request_amendment_id_amendment_id_fk" FOREIGN KEY ("amendment_id") REFERENCES "public"."amendment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "meeting_report_uq" ON "meeting_report" USING btree ("company_id","meeting_ref");--> statement-breakpoint
CREATE UNIQUE INDEX "webhook_event_uq" ON "webhook_event" USING btree ("service","event_id");