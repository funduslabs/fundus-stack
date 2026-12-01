import type { FundusEvent } from "@funduslabs/core";
import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgPolicy,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../../shared/database/index.ts";

/**
 * One event of a tenant to deliver to one webhook subscriber of a product
 * (`platform.products[].webhooks` of `fundus.config.yaml`), and how its
 * attempts went, kept for `durations.webhookRetention`. The subscriber is
 * named by product and URL; its secret stays in the configuration. The
 * product delivery worker of any replica claims due deliveries under the
 * `webhook_worker` policy; everything else reads and writes them under
 * `tenant_isolation`.
 */
export const webhooksProductDelivery = platformSchema
  .table(
    "webhooks_product_delivery",
    {
      /** The tenant. */
      tenantId: text("tenant_id").notNull(),
      /** Id of the delivery, `whp_…`. */
      id: text("id").notNull(),
      /** Slug of the product. */
      product: text("product").notNull(),
      /** URL of the product's subscriber. */
      url: text("url").notNull(),
      /** `source` of the event: `fundus-platform` or the producing product. */
      eventSource: text("event_source").notNull(),
      /** Id of the event, also the `webhook-id` header. */
      eventId: text("event_id").notNull(),
      /** Type of the event. */
      eventType: text("event_type").notNull(),
      /** The event, posted as the body. */
      event: jsonb("event").$type<FundusEvent>().notNull(),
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
      uniqueIndex("webhooks_product_delivery_event").on(
        table.tenantId,
        table.product,
        table.url,
        table.eventSource,
        table.eventId,
      ),
      index("webhooks_product_delivery_due")
        .on(table.nextAttemptAt)
        .where(sql`next_attempt_at is not null`),
      index("webhooks_product_delivery_created").on(table.createdAt),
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
