import { text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";

/**
 * The tenants of the installation. The one table without `tenant_id` and
 * row-level security: a row is the tenant itself, and the host of a request
 * is resolved to it before any tenant is known.
 */
export const tenancyTenant = platformSchema.table(
  "tenancy_tenant",
  {
    /** Globally unique id (`ten_…`); `tenantId` everywhere else. */
    id: text("id").primaryKey(),
    /** Subdomain label of the tenant origin, `<slug>.<baseDomain>`. */
    slug: text("slug").notNull(),
    /** Display name. */
    name: text("name").notNull(),
    /** `active` or `suspended` (by operators). */
    status: text("status", { enum: ["active", "suspended"] })
      .notNull()
      .default("active"),
    /** When the tenant was created. */
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** When the tenant was last changed. */
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("tenancy_tenant_slug").on(table.slug)],
);
