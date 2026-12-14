-- Every id of a resource is a UUIDv7 in a `uuid` column; `data_key.tenant_id`
-- stays text, because it also names the installation. The ids of earlier
-- versions (`usr_…`) are not converted: this migration fails on a database
-- that holds them, so create the database anew. Policies and foreign keys
-- hold the columns' types, so they are dropped and created again.
DROP POLICY "tenant_isolation" ON "platform"."outbox_message";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."access_assignment";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."access_role";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."access_role_permission";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."directory_invitation";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."directory_service_account";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."directory_team";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."directory_team_member";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."directory_user";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."events_received_event";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."identity_mfa_factor";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."identity_recovery_code";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."identity_session";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."identity_sign_in";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."identity_token";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."oauth_application";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."oauth_authorization";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."oauth_authorization_code";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."oauth_consent";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."oauth_grant";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."oauth_token";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."registry_enabled_product";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."webhooks_delivery";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."webhooks_product_delivery";
--> statement-breakpoint
DROP POLICY "tenant_isolation" ON "platform"."webhooks_subscription";
--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" DROP CONSTRAINT "access_role_permission_tenant_id_role_id_access_role_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" DROP CONSTRAINT "directory_service_account_tenant_id_owner_id_directory_user_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."directory_team" DROP CONSTRAINT "directory_team_tenant_id_parent_id_directory_team_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" DROP CONSTRAINT "directory_team_member_tenant_id_team_id_directory_team_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" DROP CONSTRAINT "identity_recovery_code_tenant_id_factor_id_identity_mfa_factor_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" DROP CONSTRAINT "oauth_authorization_tenant_id_application_id_oauth_application_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" DROP CONSTRAINT "oauth_authorization_code_tenant_id_grant_id_oauth_grant_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" DROP CONSTRAINT "oauth_consent_tenant_id_application_id_oauth_application_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" DROP CONSTRAINT "oauth_grant_tenant_id_application_id_oauth_application_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" DROP CONSTRAINT "oauth_token_tenant_id_grant_id_oauth_grant_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" DROP CONSTRAINT "webhooks_delivery_tenant_id_subscription_id_webhooks_subscription_tenant_id_id_fk";
--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."signing_key" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_assignment" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_assignment" ALTER COLUMN "subject_id" SET DATA TYPE uuid USING "subject_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_role" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_role" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" ALTER COLUMN "role_id" SET DATA TYPE uuid USING "role_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ALTER COLUMN "invited_by" SET DATA TYPE uuid USING "invited_by"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_invitation" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ALTER COLUMN "owner_id" SET DATA TYPE uuid USING "owner_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ALTER COLUMN "parent_id" SET DATA TYPE uuid USING "parent_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" ALTER COLUMN "team_id" SET DATA TYPE uuid USING "team_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" ALTER COLUMN "member_id" SET DATA TYPE uuid USING "member_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_user" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."directory_user" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."events_received_event" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."events_received_event" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_mfa_factor" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_mfa_factor" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_mfa_factor" ALTER COLUMN "subject_id" SET DATA TYPE uuid USING "subject_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ALTER COLUMN "factor_id" SET DATA TYPE uuid USING "factor_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ALTER COLUMN "subject_id" SET DATA TYPE uuid USING "subject_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_session" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_session" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_session" ALTER COLUMN "subject_id" SET DATA TYPE uuid USING "subject_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ALTER COLUMN "subject_id" SET DATA TYPE uuid USING "subject_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ALTER COLUMN "pending_factor_id" SET DATA TYPE uuid USING "pending_factor_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_sign_in" ALTER COLUMN "session_id" SET DATA TYPE uuid USING "session_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_token" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_token" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."identity_token" ALTER COLUMN "subject_id" SET DATA TYPE uuid USING "subject_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_application" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_application" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ALTER COLUMN "session_id" SET DATA TYPE uuid USING "session_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ALTER COLUMN "application_id" SET DATA TYPE uuid USING "application_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" ALTER COLUMN "grant_id" SET DATA TYPE uuid USING "grant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ALTER COLUMN "application_id" SET DATA TYPE uuid USING "application_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ALTER COLUMN "application_id" SET DATA TYPE uuid USING "application_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ALTER COLUMN "session_id" SET DATA TYPE uuid USING "session_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" ALTER COLUMN "grant_id" SET DATA TYPE uuid USING "grant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."registry_enabled_product" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ALTER COLUMN "subscription_id" SET DATA TYPE uuid USING "subscription_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ALTER COLUMN "event_id" SET DATA TYPE uuid USING "event_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ALTER COLUMN "redelivery_of" SET DATA TYPE uuid USING "redelivery_of"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" ALTER COLUMN "event_id" SET DATA TYPE uuid USING "event_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" ALTER COLUMN "tenant_id" SET DATA TYPE uuid USING "tenant_id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;
--> statement-breakpoint
ALTER TABLE "platform"."access_role_permission" ADD CONSTRAINT "access_role_permission_tenant_id_role_id_access_role_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "role_id") REFERENCES "platform"."access_role"("tenant_id", "id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ADD CONSTRAINT "directory_service_account_tenant_id_owner_id_directory_user_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "owner_id") REFERENCES "platform"."directory_user"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ADD CONSTRAINT "directory_team_tenant_id_parent_id_directory_team_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "parent_id") REFERENCES "platform"."directory_team"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."directory_team_member" ADD CONSTRAINT "directory_team_member_tenant_id_team_id_directory_team_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "team_id") REFERENCES "platform"."directory_team"("tenant_id", "id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."identity_recovery_code" ADD CONSTRAINT "identity_recovery_code_tenant_id_factor_id_identity_mfa_factor_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "factor_id") REFERENCES "platform"."identity_mfa_factor"("tenant_id", "id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization" ADD CONSTRAINT "oauth_authorization_tenant_id_application_id_oauth_application_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "application_id") REFERENCES "platform"."oauth_application"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_authorization_code" ADD CONSTRAINT "oauth_authorization_code_tenant_id_grant_id_oauth_grant_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "grant_id") REFERENCES "platform"."oauth_grant"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_consent" ADD CONSTRAINT "oauth_consent_tenant_id_application_id_oauth_application_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "application_id") REFERENCES "platform"."oauth_application"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_grant" ADD CONSTRAINT "oauth_grant_tenant_id_application_id_oauth_application_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "application_id") REFERENCES "platform"."oauth_application"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."oauth_token" ADD CONSTRAINT "oauth_token_tenant_id_grant_id_oauth_grant_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "grant_id") REFERENCES "platform"."oauth_grant"("tenant_id", "id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" ADD CONSTRAINT "webhooks_delivery_tenant_id_subscription_id_webhooks_subscription_tenant_id_id_fk" FOREIGN KEY ("tenant_id", "subscription_id") REFERENCES "platform"."webhooks_subscription"("tenant_id", "id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."outbox_message" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."access_assignment" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."access_role" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."access_role_permission" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_invitation" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_service_account" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_team" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_team_member" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."directory_user" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."events_received_event" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_mfa_factor" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_recovery_code" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_session" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_sign_in" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."identity_token" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_application" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_authorization" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_authorization_code" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_consent" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_grant" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."oauth_token" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."registry_enabled_product" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."webhooks_delivery" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."webhooks_product_delivery" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
--> statement-breakpoint
CREATE POLICY "tenant_isolation" ON "platform"."webhooks_subscription" AS PERMISSIVE FOR ALL TO public USING (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
