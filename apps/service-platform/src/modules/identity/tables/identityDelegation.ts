import { index, jsonb, primaryKey, text, timestamp, unique } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The delegations of a tenant's users (policy § 9.7 (2)): a user lets a
 * service of the installation get a JWT for them outside a request, until
 * `expiresAt`, for the receivers named. The decision is SpiceDB's (the
 * object `delegation:<id>`); the row lists the delegation, and revoking it
 * deletes the row together with the relationships, so the jwt-bearer grant
 * refuses at once. One delegation per user and service.
 */
export const identityDelegation = platformSchema
  .table(
    "identity_delegation",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the delegation, also of its SpiceDB object. */
      id: uuidColumn("id").notNull(),
      /** The user who delegates. */
      userId: uuidColumn("user_id").notNull(),
      /** Slug of the service that may act for the user. */
      service: text("service").notNull(),
      /** Slugs of the receivers the service may call for the user (`platform` for the platform). */
      receivers: jsonb("receivers").$type<readonly string[]>().notNull(),
      /** When the delegation ends by itself. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When the user created it. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      unique("identity_delegation_subject").on(table.tenantId, table.userId, table.service),
      index("identity_delegation_service").on(table.tenantId, table.service),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
