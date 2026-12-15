import { jsonb, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { uuidColumn } from "../../../shared/database/index.ts";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import type { TenantSettings } from "../interfaces/TenantSettings.ts";

/**
 * The tenants of the installation. The one table without `tenant_id` and
 * row-level security: a row is the tenant itself, and the host of a request
 * is resolved to it before any tenant is known.
 */
export const tenancyTenant = platformSchema.table(
  "tenancy_tenant",
  {
    /** Globally unique id; `tenantId` everywhere else. */
    id: uuidColumn("id").primaryKey(),
    /** Short name of the tenant: a DNS label, unique in the installation. */
    slug: text("slug").notNull(),
    /**
     * The full address of the tenant, `host` or `host:port` as in the `Host`
     * header, unique in the installation. The tenant of a request is found by
     * it, and the issuer of the tenant is derived from it.
     */
    host: text("host").notNull(),
    /** Display name. */
    name: text("name").notNull(),
    /**
     * `setting_up` until SpiceDB holds the tenant's relationships, then
     * `active`; `suspended` by operators. Only an `active` tenant is served.
     */
    status: text("status", { enum: ["setting_up", "active", "suspended"] })
      .notNull()
      .default("active"),
    /** Language for users who chose none. */
    defaultLocale: text("default_locale", { enum: ["en", "de"] })
      .notNull()
      .default("en"),
    /** Settings of the tenant's admins, defaults applied. */
    settings: jsonb("settings")
      .$type<TenantSettings>()
      .notNull()
      .default({ serviceAccounts: { onOwnerDeactivated: "suspend" }, security: { mfaRequired: false } }),
    /** When the tenant was created. */
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** When the tenant was last changed. */
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("tenancy_tenant_slug").on(table.slug),
    uniqueIndex("tenancy_tenant_host").on(table.host),
  ],
);
