-- Events take the plain envelope: `source` is gone, every type of the
-- platform starts with `platform.`, an actor holds `type`, `id` and `act`
-- only, and product deliveries keep the producing service as `producer`.
-- The tables force row-level security; the rewrite across tenants lifts it
-- for this transaction only.
ALTER TABLE "platform"."webhooks_product_delivery" RENAME COLUMN "event_source" TO "producer";--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."webhooks_product_delivery"
SET "producer" = regexp_replace("producer", '^fundus-', ''),
  "event_type" = CASE WHEN "producer" = 'fundus-platform' THEN 'platform.' || "event_type" ELSE "event_type" END,
  "event" = CASE WHEN "producer" = 'fundus-platform'
    THEN jsonb_set("event" - 'source', '{type}', to_jsonb('platform.' || ("event" ->> 'type')))
    ELSE "event" - 'source' END;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_product_delivery" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."webhooks_delivery"
SET "event_type" = CASE WHEN "event" ->> 'source' = 'fundus-platform' THEN 'platform.' || "event_type" ELSE "event_type" END,
  "event" = CASE WHEN "event" ->> 'source' = 'fundus-platform'
    THEN jsonb_set("event" - 'source', '{type}', to_jsonb('platform.' || ("event" ->> 'type')))
    ELSE "event" - 'source' END
WHERE "event" ? 'source';--> statement-breakpoint
ALTER TABLE "platform"."webhooks_delivery" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
-- Events still waiting in the outbox must reach their consumers under the new names.
ALTER TABLE "platform"."outbox_message" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."outbox_message"
SET "payload" = jsonb_set("payload", '{event}',
  CASE WHEN "payload" #>> '{event,source}' = 'fundus-platform'
    THEN jsonb_set(("payload" -> 'event') - 'source', '{type}', to_jsonb('platform.' || ("payload" #>> '{event,type}')))
    ELSE ("payload" -> 'event') - 'source' END)
WHERE "status" = 'pending' AND "payload" #> '{event,source}' IS NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" FORCE ROW LEVEL SECURITY;--> statement-breakpoint
-- Webhook subscriptions filtered the platform's events by their old names.
ALTER TABLE "platform"."webhooks_subscription" NO FORCE ROW LEVEL SECURITY;--> statement-breakpoint
UPDATE "platform"."webhooks_subscription"
SET "event_types" = (
  SELECT jsonb_agg(
    CASE WHEN split_part("entry", '.', 1) IN (
      'application', 'authorized_application', 'invitation', 'mfa_factor', 'organization', 'permission', 'product',
      'recovery_codes', 'role', 'service_account', 'session', 'sign_in', 'team', 'tenant', 'token', 'user',
      'webhook_subscription'
    ) OR "entry" LIKE 'operator\_%' THEN 'platform.' || "entry" ELSE "entry" END
    ORDER BY "position")
  FROM jsonb_array_elements_text("event_types") WITH ORDINALITY AS "types"("entry", "position"));--> statement-breakpoint
ALTER TABLE "platform"."webhooks_subscription" FORCE ROW LEVEL SECURITY;
