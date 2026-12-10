-- Organizations no longer manage their own licenses: only operators give,
-- change and end them. The permission `platform.manage_licenses` is gone,
-- so no role may contain it. The table forces row-level security per
-- tenant; the cleanup across tenants lifts it for this transaction only.
ALTER TABLE "platform"."access_role_permission" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
DELETE FROM "platform"."access_role_permission" WHERE "permission_id" = 'platform.manage_licenses';--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" FORCE ROW LEVEL SECURITY;
