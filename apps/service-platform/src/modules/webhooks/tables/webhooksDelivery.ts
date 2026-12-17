import type { EventEnvelope } from "@fundusstack/core";
import { sql } from "drizzle-orm";
import {
  check,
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
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { webhooksSubscription } from "./webhooksSubscription.ts";

/**
 * One event of a tenant to deliver to one subscriber, and how its attempts
 * went: the one delivery log, kept for `durations.webhookRetention`. The
 * subscriber is a subscription of the tenant (`subscription_id`) or an
 * internal subscriber of the installation (`subscriber`, its name in
 * `platform.internalSubscribers`; its URL and secret stay in the
 * configuration), exactly one of both. The delivery worker of any replica
 * claims due deliveries (`next_attempt_at`) under the `webhook_worker`
 * policy; everything else reads and writes them under `tenant_isolation`.
 */
export const webhooksDelivery = platformSchema
  .table(
    "webhooks_delivery",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the delivery. */
      id: uuidColumn("id").notNull(),
      /** The tenant subscription it goes to; null for an internal subscriber. */
      subscriptionId: uuidColumn("subscription_id"),
      /** The internal subscriber it goes to; null for a tenant subscription. */
      subscriber: text("subscriber"),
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
      /** Token of the claim that holds it; only that claim records an attempt. */
      claimToken: text("claim_token"),
      /** When an attempt succeeded. */
      deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("webhooks_delivery_event")
        .on(table.tenantId, table.subscriptionId, table.eventId)
        .where(sql`redelivery_of is null`),
      uniqueIndex("webhooks_delivery_subscriber_event")
        .on(table.tenantId, table.subscriber, table.eventId)
        .where(sql`subscriber is not null`),
      check("webhooks_delivery_one_target", sql`(subscription_id is null) <> (subscriber is null)`),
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
