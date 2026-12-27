-- service-gateway is service-proxy: its routes and their events change names with it. The routes keep their data.
-- Subscriptions to the old event types follow; the rewrite across tenants lifts the forced row-level security for this
-- transaction only.
ALTER TABLE "platform"."registry_gateway_route" RENAME TO "registry_proxy_route";--> statement-breakpoint
ALTER TABLE "platform"."registry_proxy_route" DROP CONSTRAINT "registry_gateway_route_target_form";--> statement-breakpoint
DROP INDEX "platform"."registry_gateway_route_target";--> statement-breakpoint
ALTER TABLE "platform"."registry_proxy_route" DROP CONSTRAINT "registry_gateway_route_tenant_id_id_pk";--> statement-breakpoint
ALTER TABLE "platform"."registry_proxy_route" ADD CONSTRAINT "registry_proxy_route_tenant_id_id_pk" PRIMARY KEY("tenant_id","id");--> statement-breakpoint
CREATE UNIQUE INDEX "registry_proxy_route_target" ON "platform"."registry_proxy_route" USING btree ("tenant_id","service","target");--> statement-breakpoint
ALTER TABLE "platform"."registry_proxy_route" ADD CONSTRAINT "registry_proxy_route_target_form" CHECK ("platform"."registry_proxy_route"."target" ~ '^[a-z][a-z0-9-]{0,62}$');--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."webhooks_subscription"
SET "event_types" = replace("event_types"::text, '"platform.gateway_route.', '"platform.proxy_route.')::jsonb
WHERE strpos("event_types"::text, '"platform.gateway_route.') > 0;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" FORCE ROW LEVEL SECURITY;
