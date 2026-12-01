ALTER TABLE "platform"."directory_user" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "platform"."registry_license" ADD COLUMN "data_purge_due_at" timestamp with time zone;--> statement-breakpoint
CREATE POLICY "license_sweeper" ON "platform"."registry_license" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.license_sweeper', true) = 'on');