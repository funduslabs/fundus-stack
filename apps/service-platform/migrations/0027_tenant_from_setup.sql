-- Every statement may run again, as in 0026.
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN IF NOT EXISTS "from_setup" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "tenancy_tenant_from_setup" ON "platform"."tenancy_tenant" USING btree ("from_setup") WHERE "platform"."tenancy_tenant"."from_setup";