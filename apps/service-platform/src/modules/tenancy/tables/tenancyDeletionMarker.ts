import { sql } from "drizzle-orm";
import { boolean, check, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";

/**
 * That a tenant of the installation was deleted, so `platform.setup` never
 * creates one again in its place. At most one row, and it names no tenant: no
 * `tenant_id`, no row-level security.
 */
export const tenancyDeletionMarker = platformSchema.table(
  "tenancy_deletion_marker",
  {
    /** Always `true`: the table holds at most one row. */
    onlyRow: boolean("only_row").primaryKey().default(true),
    /** When a tenant was last deleted. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }).notNull(),
  },
  (table) => [check("tenancy_deletion_marker_only_row", sql`${table.onlyRow}`)],
);
