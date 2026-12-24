ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "phase" text DEFAULT 'handed_over' NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "closed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "example_owner_id" uuid;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD CONSTRAINT "tenancy_tenant_demo_phase" CHECK ("platform"."tenancy_tenant"."is_demo" or "platform"."tenancy_tenant"."phase" = 'handed_over');--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD CONSTRAINT "tenancy_tenant_closed_at" CHECK (("platform"."tenancy_tenant"."closed_at" is null or "platform"."tenancy_tenant"."is_demo") and ("platform"."tenancy_tenant"."phase" <> 'filling' or "platform"."tenancy_tenant"."closed_at" is null) and ("platform"."tenancy_tenant"."phase" <> 'closing' or "platform"."tenancy_tenant"."closed_at" is not null));--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD CONSTRAINT "tenancy_tenant_example_owner" CHECK ("platform"."tenancy_tenant"."example_owner_id" is null or "platform"."tenancy_tenant"."phase" <> 'handed_over');--> statement-breakpoint
-- The phases of a demo that a service fills go only forward (filling, closing, handed_over), and its filling ends once.
CREATE FUNCTION "platform"."refuse_phase_change"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	RAISE EXCEPTION 'the phase of tenant % cannot change from % to %', OLD."id", OLD."phase", NEW."phase" USING ERRCODE = 'check_violation', CONSTRAINT = 'tenancy_tenant_phase_forward';
END;
$$;--> statement-breakpoint
CREATE TRIGGER "tenancy_tenant_phase_forward" BEFORE UPDATE ON "platform"."tenancy_tenant" FOR EACH ROW WHEN ((OLD."phase" IS DISTINCT FROM NEW."phase" AND (OLD."phase", NEW."phase") NOT IN (('filling', 'closing'), ('closing', 'handed_over'))) OR (OLD."closed_at" IS DISTINCT FROM NEW."closed_at" AND NOT (OLD."phase" = 'filling' AND NEW."phase" = 'closing'))) EXECUTE FUNCTION "platform"."refuse_phase_change"();
