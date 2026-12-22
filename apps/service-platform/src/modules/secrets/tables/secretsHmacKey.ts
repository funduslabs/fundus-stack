import { integer, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * The key of each tenant for the HMACs of its secret values, generated on
 * first use and encrypted with the key of the tenant. Without it, nobody can
 * test a guess of a value against an event.
 */
export const secretsHmacKey = platformSchema
  .table(
    "secrets_hmac_key",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The generation of the key: `1`, the one key of the tenant; a later one would replace it. */
      generation: integer("generation").notNull().default(1),
      /** The key, encrypted with the key of the tenant. */
      key: text("key").notNull(),
      /** When it was generated. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.generation] }), tenantIsolationPolicy()],
  )
  .enableRLS();
