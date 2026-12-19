-- The ZedToken of the last relationship write of the platform's users, teams, service accounts and roles, and the generation of each tenant's membership changes that tells whether a stored token is still fresh enough.
ALTER TABLE "platform"."access_role" ADD COLUMN "zed_token" text;--> statement-breakpoint
ALTER TABLE "platform"."access_role" ADD COLUMN "zed_token_generation" bigint;--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ADD COLUMN "zed_token" text;--> statement-breakpoint
ALTER TABLE "platform"."directory_service_account" ADD COLUMN "zed_token_generation" bigint;--> statement-breakpoint
ALTER TABLE "platform"."directory_user" ADD COLUMN "zed_token" text;--> statement-breakpoint
ALTER TABLE "platform"."directory_user" ADD COLUMN "zed_token_generation" bigint;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "authz_generation" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."tenancy_tenant" ADD COLUMN "zed_token" text;--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ADD COLUMN "zed_token" text;--> statement-breakpoint
ALTER TABLE "platform"."directory_team" ADD COLUMN "zed_token_generation" bigint;