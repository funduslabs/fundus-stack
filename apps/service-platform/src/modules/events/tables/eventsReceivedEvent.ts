import { jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import type { ReceivedEventPayload } from "../interfaces/ReceivedEventPayload.ts";

/**
 * The events services delivered with `POST /events`, with the
 * `Idempotency-Key` of each, so that a retried delivery is recognised and
 * creates no second event. A row stays until its tenant is deleted.
 */
export const eventsReceivedEvent = platformSchema
  .table(
    "events_received_event",
    {
      /** The tenant, from the token. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The event id, assigned by the platform. */
      id: uuidColumn("id").notNull(),
      /** Slug of the service that delivered it, from the token. */
      producer: text("producer").notNull(),
      /** The id of the producer's outbox entry; its retries send the same. */
      idempotencyKey: text("idempotency_key").notNull(),
      /** The event as accepted: type, actor, time, data and audience. */
      payload: jsonb("payload").$type<ReceivedEventPayload>().notNull(),
      /** SHA-256 of the canonical content, to tell a retry from another event with the same key. */
      contentHash: text("content_hash").notNull(),
      /** When the platform accepted it. */
      receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("events_received_event_idempotency_key").on(
        table.tenantId,
        table.producer,
        table.idempotencyKey,
      ),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
