import { foreignKey, index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The teams of a tenant. A team with a parent is a subteam; SpiceDB holds
 * the same tree (`team#parent`) for permission checks.
 */
export const directoryTeam = platformSchema
  .table(
    "directory_team",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the team. */
      id: uuidColumn("id").notNull(),
      /** Name shown in the platform. */
      name: text("name").notNull(),
      /** What the team is for; empty when not set. */
      description: text("description").notNull().default(""),
      /** Id of the group in an identity provider (SCIM), unique in the tenant. */
      externalId: text("external_id"),
      /** Connector that maintains the team, or null. */
      managedBy: text("managed_by"),
      /** The parent team; null for a top-level team. */
      parentId: uuidColumn("parent_id"),
      /** When the team was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the team last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("directory_team_external_id").on(table.tenantId, table.externalId),
      index("directory_team_parent").on(table.tenantId, table.parentId),
      foreignKey({
        columns: [table.tenantId, table.parentId],
        foreignColumns: [table.tenantId, table.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
