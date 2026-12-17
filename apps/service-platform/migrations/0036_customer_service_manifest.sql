-- The last valid manifest of each customer service, which declares its permissions, as the platform last fetched it.
ALTER TABLE "platform"."registry_customer_service" ADD COLUMN "manifest" jsonb;
