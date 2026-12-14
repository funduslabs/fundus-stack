import { integer, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../database/index.ts";

/**
 * The wrapped data keys of envelope encryption (`@funduslabs/secrets`): one
 * per tenant and version, and one of the installation under `tenant_id`
 * `installation`. A key is stored only encrypted with the master key of
 * `platform.keyManagement`.
 */
export const dataKey = platformSchema
  .table(
    "data_key",
    {
      /** The tenant, or `installation`. */
      tenantId: text("tenant_id").notNull(),
      /** 1 for the first key, one more for every rotation. */
      version: integer("version").notNull(),
      /** The data key, encrypted with the master key. */
      wrappedKey: text("wrapped_key").notNull(),
      /** When it was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.version] }), tenantIsolationPolicy()],
  )
  .enableRLS();
