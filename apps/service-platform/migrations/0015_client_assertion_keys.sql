ALTER TABLE "platform"."oauth_application" ADD COLUMN "jwks" jsonb;--> statement-breakpoint
ALTER TABLE "platform"."oauth_application" ADD COLUMN "jwks_uri" text;--> statement-breakpoint
-- The secret is no longer accepted in the body: confidential clients that
-- registered that method keep their secret and send it with HTTP Basic.
-- The table forces row-level security per tenant; the update across tenants
-- lifts it for this transaction only.
ALTER TABLE "platform"."oauth_application" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."oauth_application" SET "token_endpoint_auth_method" = 'client_secret_basic' WHERE "token_endpoint_auth_method" NOT IN ('none', 'client_secret_basic', 'private_key_jwt');--> statement-breakpoint
ALTER TABLE "platform"."oauth_application" FORCE ROW LEVEL SECURITY;
