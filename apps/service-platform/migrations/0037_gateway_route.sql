CREATE TABLE "platform"."registry_gateway_route" (
	"tenant_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"service" text NOT NULL,
	"target" text NOT NULL,
	"url" text NOT NULL,
	"certificate_authority" text,
	"is_enabled" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_gateway_route_tenant_id_id_pk" PRIMARY KEY("tenant_id","id"),
	CONSTRAINT "registry_gateway_route_target_form" CHECK ("platform"."registry_gateway_route"."target" ~ '^[a-z][a-z0-9-]{0,62}$')
);
--> statement-breakpoint
ALTER TABLE "platform"."registry_gateway_route" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."registry_gateway_route" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE UNIQUE INDEX "registry_gateway_route_target" ON "platform"."registry_gateway_route" USING btree ("tenant_id","service","target");--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_gateway_route" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);