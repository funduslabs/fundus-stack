ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "is_demo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD CONSTRAINT "tenancy_tenant_demo_expiry" CHECK ("platform"."tenancy_tenant"."is_demo" = ("platform"."tenancy_tenant"."expires_at" is not null));--> statement-breakpoint
-- Whether a tenant is a demo is set when it is created: no tenant becomes a demo afterwards, and no demo another tenant.
CREATE FUNCTION "platform"."refuse_demo_mark_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	RAISE EXCEPTION 'is_demo of tenant % cannot be changed', OLD."id" USING ERRCODE = 'check_violation', CONSTRAINT = 'tenancy_tenant_demo_mark';
END;
$$;--> statement-breakpoint
CREATE TRIGGER "tenancy_tenant_demo_mark" BEFORE UPDATE ON "platform"."tenancy_tenant" FOR EACH ROW WHEN (OLD."is_demo" IS DISTINCT FROM NEW."is_demo") EXECUTE FUNCTION "platform"."refuse_demo_mark_change"();
