import { primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The products and enterprise extensions enabled for a tenant: one row per
 * tenant and product, present while the product is enabled. A product
 * without a row is not enabled; there are no variants, trials, limits or
 * end dates (`Tenancy.md`, `Product enablement.md`).
 */
export const registryEnabledProduct = platformSchema
  .table(
    "registry_enabled_product",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Slug of the product. */
      product: text("product").notNull(),
      /** When it was enabled. */
      enabledAt: timestamp("enabled_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.product] }), tenantIsolationPolicy()],
  )
  .enableRLS();
