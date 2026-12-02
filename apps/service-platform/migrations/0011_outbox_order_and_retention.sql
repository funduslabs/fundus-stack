-- Queue order of the outbox. Existing messages keep their previous order
-- (`created_at`, `id`); the table forces row-level security, so the
-- backfill runs under the dispatcher's policy.
SELECT set_config('app.outbox_dispatcher', 'on', true);--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" ADD COLUMN "position" bigint;--> statement-breakpoint
UPDATE "platform"."outbox_message" AS "message" SET "position" = "ordered"."position"
FROM (
  SELECT "tenant_id", "id", row_number() OVER (ORDER BY "created_at", "id") AS "position"
  FROM "platform"."outbox_message"
) AS "ordered"
WHERE "message"."tenant_id" = "ordered"."tenant_id" AND "message"."id" = "ordered"."id";--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" ALTER COLUMN "position" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "platform"."outbox_message" ALTER COLUMN "position" ADD GENERATED ALWAYS AS IDENTITY (sequence name "platform"."outbox_message_position_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1);--> statement-breakpoint
SELECT setval('"platform"."outbox_message_position_seq"', coalesce(max("position"), 0) + 1, false) FROM "platform"."outbox_message";--> statement-breakpoint
SELECT set_config('app.outbox_dispatcher', '', true);--> statement-breakpoint
CREATE INDEX "outbox_message_pending_position" ON "platform"."outbox_message" USING btree ("tenant_id","position") WHERE status = 'pending';--> statement-breakpoint
CREATE INDEX "outbox_message_processed" ON "platform"."outbox_message" USING btree ("processed_at") WHERE status = 'processed';
