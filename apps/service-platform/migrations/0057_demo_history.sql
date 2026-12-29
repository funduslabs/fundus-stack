ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "handed_over_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "people_count" integer;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD CONSTRAINT "tenancy_tenant_handed_over_at" CHECK ("platform"."tenancy_tenant"."handed_over_at" is null or ("platform"."tenancy_tenant"."is_demo" and "platform"."tenancy_tenant"."phase" = 'handed_over'));--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD CONSTRAINT "tenancy_tenant_people_count" CHECK ("platform"."tenancy_tenant"."people_count" is null or ("platform"."tenancy_tenant"."is_demo" and "platform"."tenancy_tenant"."people_count" >= 0));--> statement-breakpoint
-- Until its hand-over no real person got into a demo that a service fills. What happened in a demo that is handed over already is not known.
UPDATE "platform"."tenancy_tenant" SET "people_count" = 0 WHERE "is_demo" AND "phase" <> 'handed_over';--> statement-breakpoint
-- A demo is handed over once and never forgets anybody who got an account in it; what is not known stays unknown.
CREATE FUNCTION "platform"."refuse_demo_history_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	RAISE EXCEPTION 'the hand-over and the people of tenant % cannot be changed afterwards', OLD."id" USING ERRCODE = 'check_violation', CONSTRAINT = 'tenancy_tenant_demo_history';
END;
$$;--> statement-breakpoint
CREATE TRIGGER "tenancy_tenant_demo_history" BEFORE UPDATE ON "platform"."tenancy_tenant" FOR EACH ROW WHEN ((OLD."handed_over_at" IS DISTINCT FROM NEW."handed_over_at" AND OLD."phase" = 'handed_over') OR (OLD."people_count" IS DISTINCT FROM NEW."people_count" AND coalesce(NEW."people_count" < OLD."people_count", true))) EXECUTE FUNCTION "platform"."refuse_demo_history_change"();
