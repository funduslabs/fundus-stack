import { uuidColumn } from "../../database/uuidColumn.ts";
import type { RelationshipFilter, RelationshipUpdate } from "@fundusstack/authz";
import type { OutboxPayload } from "@fundusstack/events-server";
import { sql } from "drizzle-orm";
import { bigint, index, integer, jsonb, pgPolicy, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../database/tenantIsolationPolicy.ts";

/**
 * The outbox (ADR G-0011 §8.2) in the shape of `outboxTableSql` of
 * `@fundusstack/events-server`: every state change writes its `EventEnvelope`
 * and its SpiceDB relationship writes here, in the same transaction as the
 * change. The outbox dispatcher of any replica claims pending messages and
 * works them off. A tenant table: written under `tenant_isolation`, read by
 * the dispatcher under `outbox_dispatcher`.
 */
export const outboxMessage = platformSchema
  .table(
    "outbox_message",
    {
      /** Tenant of the state change. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the message. */
      id: uuidColumn("id").notNull(),
      /** What the message carries: an event or SpiceDB relationship changes. */
      payload: jsonb("payload").$type<OutboxPayload<RelationshipUpdate, RelationshipFilter>>().notNull(),
      /** `pending` until worked off, then `processed`, or `dead` after the last failed attempt. */
      status: text("status", { enum: ["pending", "processed", "dead"] })
        .notNull()
        .default("pending"),
      /** Attempts so far, counted when a replica claims the message. */
      attempts: integer("attempts").notNull().default(0),
      /** When the message may be claimed next (later after a failure). */
      availableAt: timestamp("available_at", { withTimezone: true }).notNull().defaultNow(),
      /** Until when the replica that claimed it holds it; afterwards another may claim it. */
      lockedUntil: timestamp("locked_until", { withTimezone: true }),
      /** Why the last attempt failed. */
      lastError: text("last_error"),
      /** When the state change was committed. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the message was worked off. */
      processedAt: timestamp("processed_at", { withTimezone: true }),
      /** Queue order: claims and relationship changes of a tenant follow it. */
      position: bigint("position", { mode: "number" }).generatedAlwaysAsIdentity(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      index("outbox_message_pending")
        .on(table.availableAt)
        .where(sql`status = 'pending'`),
      index("outbox_message_pending_position")
        .on(table.tenantId, table.position)
        .where(sql`status = 'pending'`),
      index("outbox_message_processed")
        .on(table.processedAt)
        .where(sql`status = 'processed'`),
      tenantIsolationPolicy(),
      pgPolicy("outbox_dispatcher", {
        as: "permissive",
        for: "all",
        using: sql`current_setting('app.outbox_dispatcher', true) = 'on'`,
        withCheck: sql`current_setting('app.outbox_dispatcher', true) = 'on'`,
      }),
    ],
  )
  .enableRLS();
