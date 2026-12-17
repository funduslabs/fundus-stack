import { sql } from "drizzle-orm";
import { pgPolicy, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../shared/database/uuidColumn.ts";

/**
 * The products a tenant had disabled whose data is still to be deleted: one
 * row per tenant and product, written when an operator disables the product
 * and gone when it is enabled again or once its data is deleted. It starts
 * the 30 days and holds the state of the final deletion. A tenant table; the
 * deletion workers may read the rows of every tenant, never write them.
 */
export const registryProductDeletion = platformSchema
  .table(
    "registry_product_deletion",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Slug of the product. */
      product: text("product").notNull(),
      /** Id of the confirmation the product gives. */
      id: uuidColumn("id").notNull(),
      /** When the product was disabled; the 30 days start here. */
      disabledAt: timestamp("disabled_at", { withTimezone: true }).notNull().defaultNow(),
      /**
       * When `platform.product.purge_due` was last emitted; null until an
       * operator starts the final deletion.
       */
      purgeDueAt: timestamp("purge_due_at", { withTimezone: true }),
      /** When the product confirmed that it deleted its data; null while the platform waits for it. */
      confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
      /** When operators were last reminded of it by email. */
      remindedAt: timestamp("reminded_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.product] }),
      tenantIsolationPolicy(),
      pgPolicy("product_deletion_select", {
        as: "permissive",
        for: "select",
        using: sql`current_setting('app.product_deletion', true) = 'on'`,
      }),
    ],
  )
  .enableRLS();
