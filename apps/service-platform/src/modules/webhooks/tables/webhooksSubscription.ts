import { integer, jsonb, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The webhook subscriptions of a tenant (ADR G-0012 §9.4): an endpoint, the
 * event types it receives and the secret its deliveries are signed with,
 * encrypted with the data key of the tenant, bound to tenant and row. After a rotation the
 * previous secret keeps signing until `previous_secret_expires_at`.
 */
export const webhooksSubscription = platformSchema
  .table(
    "webhooks_subscription",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the subscription. */
      id: uuidColumn("id").notNull(),
      /** Endpoint the deliveries are posted to. */
      url: text("url").notNull(),
      /** What the subscription is for, shown to admins. */
      description: text("description"),
      /** Event types, `<namespace>.*` or `*` for all. */
      eventTypes: jsonb("event_types").$type<readonly string[]>().notNull(),
      /** `active`, or `disabled` (no deliveries). */
      status: text("status", { enum: ["active", "disabled"] })
        .notNull()
        .default("active"),
      /** Why it is disabled: by an admin, or after consecutive failures. */
      disabledReason: text("disabled_reason", { enum: ["manual", "consecutive_failures"] }),
      /** The signing secret (`whsec_…`), AES-256-GCM encrypted. */
      secret: text("secret").notNull(),
      /** The secret before the last rotation, encrypted; signs alongside until it expires. */
      previousSecret: text("previous_secret"),
      /** Until when the previous secret signs too. */
      previousSecretExpiresAt: timestamp("previous_secret_expires_at", { withTimezone: true }),
      /** Failed delivery attempts since the last successful one. */
      consecutiveFailures: integer("consecutive_failures").notNull().default(0),
      /** When the subscription was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.id] }), tenantIsolationPolicy()],
  )
  .enableRLS();
