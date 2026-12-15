import type { EventEnvelope } from "@fundusstack/core";
import { sql } from "drizzle-orm";
import {
  foreignKey,
  index,
  integer,
  jsonb,
  pgPolicy,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy, uuidColumn } from "../../../shared/database/index.ts";
import { webhooksSubscription } from "./webhooksSubscription.ts";

/**
 * One event to deliver to one subscription, and how its attempts went (the
 * delivery log, kept for `durations.webhookRetention`). The delivery
 * worker of any replica claims due deliveries (`next_attempt_at`) under
 * the `webhook_worker` policy; everything else reads and writes them under
 * `tenant_isolation`.
 */
export const webhooksDelivery = platformSchema
  .table(
    "webhooks_delivery",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the delivery. */
      id: uuidColumn("id").notNull(),
      /** The subscription it goes to. */
      subscriptionId: uuidColumn("subscription_id").notNull(),
      /** Id of the event, also the `webhook-id` header. */
      eventId: uuidColumn("event_id").notNull(),
      /** Type of the event. */
      eventType: text("event_type").notNull(),
      /** The event, posted as the body. */
      event: jsonb("event").$type<EventEnvelope>().notNull(),
      /**
       * `pending` until the first attempt, `succeeded` after a `2xx`, `failed` while a
       * retry is due, `dead` when no attempt follows.
       */
      status: text("status", { enum: ["pending", "succeeded", "failed", "dead"] })
        .notNull()
        .default("pending"),
      /** Attempts so far. */
      attempts: integer("attempts").notNull().default(0),
      /** HTTP status of the last attempt, when the endpoint answered. */
      responseStatus: integer("response_status"),
      /** Why the last attempt failed. */
      lastError: text("last_error"),
      /** The delivery this one repeats (`POST …/redeliver`), or null. */
      redeliveryOf: uuidColumn("redelivery_of"),
      /** When the delivery was scheduled. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the last attempt ended. */
      lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true }),
      /** When the next attempt is due; null once succeeded or dead. */
      nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).defaultNow(),
      /** Until when the replica that claimed it holds it. */
      lockedUntil: timestamp("locked_until", { withTimezone: true }),
      /** When an attempt succeeded. */
      deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("webhooks_delivery_event")
        .on(table.tenantId, table.subscriptionId, table.eventId)
        .where(sql`redelivery_of is null`),
      index("webhooks_delivery_due")
        .on(table.nextAttemptAt)
        .where(sql`next_attempt_at is not null`),
      index("webhooks_delivery_created").on(table.createdAt),
      foreignKey({
        columns: [table.tenantId, table.subscriptionId],
        foreignColumns: [webhooksSubscription.tenantId, webhooksSubscription.id],
      }).onDelete("cascade"),
      tenantIsolationPolicy(),
      pgPolicy("webhook_worker", {
        as: "permissive",
        for: "all",
        using: sql`current_setting('app.webhook_worker', true) = 'on'`,
        withCheck: sql`current_setting('app.webhook_worker', true) = 'on'`,
      }),
    ],
  )
  .enableRLS();
