-- Permission ids carry the product slug instead of the SpiceDB namespace:
-- `mcp_gateway.use` becomes `mcp-gateway.use`. A slug holds no underscore,
-- so every underscore before the dot was a hyphen. SpiceDB names do not
-- change. Both tables force row-level security per tenant; the rewrite
-- across tenants lifts it for this transaction only.
ALTER TABLE "platform"."access_role_permission" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."access_role_permission"
SET "permission_id" = replace(split_part("permission_id", '.', 1), '_', '-') || '.' || split_part("permission_id", '.', 2)
WHERE strpos(split_part("permission_id", '.', 1), '_') > 0;--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."access_assignment" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."access_assignment"
SET "target_id" = replace(split_part("target_id", '.', 1), '_', '-') || '.' || split_part("target_id", '.', 2)
WHERE "kind" = 'permission' AND strpos(split_part("target_id", '.', 1), '_') > 0;--> statement-breakpoint
ALTER TABLE "platform"."access_assignment" FORCE ROW LEVEL SECURITY;
