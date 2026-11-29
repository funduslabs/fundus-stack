import { jsonb, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../../shared/database/index.ts";

/**
 * The webhook subscriptions of a tenant (ADR G-0012 §9.4): an endpoint, the
 * event types it receives and the secret its deliveries are signed with,
 * encrypted with `platform.webhooks.encryptionKey`.
 */
export const webhooksSubscription = platformSchema
  .table(
    "webhooks_subscription",
    {
      /** The tenant. */
      tenantId: text("tenant_id").notNull(),
      /** Id of the subscription, `whs_…`. */
      id: text("id").notNull(),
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
      /** When the subscription was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.id] }), tenantIsolationPolicy()],
  )
  .enableRLS();
