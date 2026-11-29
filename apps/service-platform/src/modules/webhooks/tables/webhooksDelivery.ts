import type { FundusEvent } from "@fundusstack/core";
import { foreignKey, integer, jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../../shared/database/index.ts";
import { webhooksSubscription } from "./webhooksSubscription.ts";

/**
 * One event to deliver to one subscription, and how its attempts went.
 * The attempts themselves run as outbox tasks, with the outbox's retries.
 */
export const webhooksDelivery = platformSchema
  .table(
    "webhooks_delivery",
    {
      /** The tenant. */
      tenantId: text("tenant_id").notNull(),
      /** Id of the delivery, `whd_…`. */
      id: text("id").notNull(),
      /** The subscription it goes to. */
      subscriptionId: text("subscription_id").notNull(),
      /** Id of the event, also the `webhook-id` header. */
      eventId: text("event_id").notNull(),
      /** Type of the event. */
      eventType: text("event_type").notNull(),
      /** The event, posted as the body. */
      event: jsonb("event").$type<FundusEvent>().notNull(),
      /** `pending` before the first attempt, `delivered` after a `2xx`, `failing` while attempts fail. */
      status: text("status", { enum: ["pending", "delivered", "failing"] })
        .notNull()
        .default("pending"),
      /** Attempts so far. */
      attempts: integer("attempts").notNull().default(0),
      /** HTTP status of the last attempt, when the endpoint answered. */
      responseStatus: integer("response_status"),
      /** Why the last attempt failed. */
      lastError: text("last_error"),
      /** When the delivery was scheduled. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the last attempt ended. */
      lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true }),
      /** When an attempt succeeded. */
      deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("webhooks_delivery_event").on(table.tenantId, table.subscriptionId, table.eventId),
      foreignKey({
        columns: [table.tenantId, table.subscriptionId],
        foreignColumns: [webhooksSubscription.tenantId, webhooksSubscription.id],
      }).onDelete("cascade"),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
