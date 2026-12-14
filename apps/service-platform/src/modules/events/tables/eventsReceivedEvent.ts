import { jsonb, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy, uuidColumn } from "../../../shared/database/index.ts";
import type { ReceivedEventPayload } from "../interfaces/ReceivedEventPayload.ts";

/**
 * The events products delivered with `POST /events` (ADR G-0012 §5.3),
 * by the id from the product's outbox, so that a retried delivery is
 * recognised and not processed twice.
 */
export const eventsReceivedEvent = platformSchema
  .table(
    "events_received_event",
    {
      /** The tenant, from the product credential. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The event id from the product's outbox. */
      id: uuidColumn("id").notNull(),
      /** Slug of the product that delivered it. */
      product: text("product").notNull(),
      /** The event as accepted: type, actor, time, data and audience. */
      payload: jsonb("payload").$type<ReceivedEventPayload>().notNull(),
      /** SHA-256 of the canonical content, to tell a retry from another event with the same id. */
      contentHash: text("content_hash").notNull(),
      /** When the platform accepted it. */
      receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.id] }), tenantIsolationPolicy()],
  )
  .enableRLS();
