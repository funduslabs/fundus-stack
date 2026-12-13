-- Every tenant stores its full address, `host` or `host:port` as in the
-- `Host` header; the tenant of a request is found by it. Until now the
-- address was computed from the slug and the tenancy mode in the
-- configuration, which the database does not know: existing tenants get the
-- placeholder `<slug>.invalid`, which nothing reaches, and need their real
-- address set before they are served again.
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "host" text;--> statement-breakpoint
UPDATE "platform"."tenancy_tenant" SET "host" = "slug" || '.invalid';--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ALTER COLUMN "host" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "tenancy_tenant_host" ON "platform"."tenancy_tenant" USING btree ("host");
