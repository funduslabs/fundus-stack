CREATE TABLE "platform"."signing_key" (
	"id" text PRIMARY KEY NOT NULL,
	"public_jwk" jsonb NOT NULL,
	"private_jwk" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "platform"."events_received_event" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"product" text NOT NULL,
	"payload" jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_received_event_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."events_received_event" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."events_received_event" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."registry_license" (
	"tenant_id" text NOT NULL,
	"id" text NOT NULL,
	"product" text NOT NULL,
	"plan" text NOT NULL,
	"status" text NOT NULL,
	"source" text NOT NULL,
	"trial_ends_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"expired_at" timestamp with time zone,
	"data_retained_until" timestamp with time zone,
	"limits" jsonb,
	"had_trial" boolean DEFAULT false NOT NULL,
	"acquired_by_type" text,
	"acquired_by_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_license_tenant_id_id_pk" PRIMARY KEY("tenant_id","id")
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_license" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_license" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "platform"."registry_product" (
	"slug" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"manifest" jsonb,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "registry_license_product" ON "platform"."registry_license" USING btree ("tenant_id","product");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."events_received_event" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_license" AS PERMISSIVE FOR ALL TO public USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));