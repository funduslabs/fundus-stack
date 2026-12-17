import { integer, primaryKey, text, timestamp, pgPolicy } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { platformSchema } from "../../database/tables/platformSchema.ts";

/**
 * The wrapped data keys of envelope encryption (`@fundusstack/secrets`): one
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
    (table) => [
      primaryKey({ columns: [table.tenantId, table.version] }), // The owner is a tenant id or `installation`, so the column stays text.
      pgPolicy("tenant_isolation", {
        as: "permissive",
        for: "all",
        using: sql`tenant_id = current_setting('app.tenant_id', true)`,
        withCheck: sql`tenant_id = current_setting('app.tenant_id', true)`,
      }),
    ],
  )
  .enableRLS();
