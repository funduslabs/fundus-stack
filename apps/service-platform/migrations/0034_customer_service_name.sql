-- A name of each customer service for the administration; services registered before it are named by their slug.
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "name" text;--> statement-breakpoint
UPDATE "platform"."registry_customer_service" SET "name" = "slug";--> statement-breakpoint
ALTER TABLE "platform"."registry_customer_service" ALTER COLUMN "name" SET NOT NULL;
