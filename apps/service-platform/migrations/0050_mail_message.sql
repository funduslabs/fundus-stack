CREATE TABLE "platform"."mail_message" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"kind" text NOT NULL,
	"user_id" uuid,
	"topic" text,
	"content" text NOT NULL,
	"language" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"locked_until" timestamp with time zone,
	"claim_token" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mail_message_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."mail_message" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."mail_message" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "mail_message_topic" ON "platform"."mail_message" USING btree ("tenant_id","kind","topic") WHERE topic is not null;--> statement-breakpoint
CREATE INDEX "mail_message_due" ON "platform"."mail_message" USING btree ("next_attempt_at");--> statement-breakpoint
CREATE INDEX "mail_message_user" ON "platform"."mail_message" USING btree ("tenant_id","user_id");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."mail_message" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);--> statement-breakpoint
CREATE POLICY "mail_worker" ON "platform"."mail_message" AS PERMISSIVE FOR ALL TO public USING (current_setting('app.mail_worker', true) = 'on') WITH CHECK (current_setting('app.mail_worker', true) = 'on');