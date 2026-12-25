import { primaryKey, text } from "drizzle-orm/pg-core";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { byteaColumn } from "../../../tables/byteaColumn.ts";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * The logos of the tenants, at most one each; a tenant without one has no
 * row. A table of its own, because the row of the tenant is read with every
 * request. It never holds what somebody uploaded, only the bitmap the
 * platform drew from it (`convertLogo`).
 */
export const tenancyLogo = platformSchema
  .table(
    "tenancy_logo",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Which logo of the tenant it is: `main`, the one logo it has; another one, such as for mails, would be another kind. */
      kind: text("kind", { enum: ["main"] })
        .notNull()
        .default("main"),
      /** The logo as a PNG that fits into `LOGO_BOX`. */
      image: byteaColumn("image").notNull(),
      /** The background the logo can be seen on. */
      background: text("background", { enum: ["light", "dark"] }).notNull(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.kind] }), tenantIsolationPolicy()],
  )
  .enableRLS();
