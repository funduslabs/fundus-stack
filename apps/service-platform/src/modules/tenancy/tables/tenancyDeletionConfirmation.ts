import { text, timestamp, primaryKey, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The services the final deletion of a tenant waits for, and which of them
 * confirmed that they deleted its data: one row per service, written for
 * every installed service when the final deletion starts. A tenant table;
 * it goes with the tenant.
 */
export const tenancyDeletionConfirmation = platformSchema
  .table(
    "tenancy_deletion_confirmation",
    {
      /** The tenant being deleted. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the confirmation. */
      id: uuidColumn("id").notNull(),
      /** Slug of the service. */
      service: text("service").notNull(),
      /** When the service confirmed; null while the platform waits for it. */
      confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("tenancy_deletion_confirmation_service").on(table.tenantId, table.service),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
