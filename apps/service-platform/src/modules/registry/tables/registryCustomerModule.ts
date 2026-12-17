import { check, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The customer modules of a tenant (`Module federation.md`, Registration): a
 * module of the user interface that a customer runs itself, registered with a
 * name, a description, the URL of its server and a slug that starts with `x-`.
 * The slug is unique in the tenant and the same slug may exist in two tenants;
 * row-level security keeps every tenant to its own rows. The order of
 * registration (`created_at`, then `id`) is the order of the module list.
 */
export const registryCustomerModule = platformSchema
  .table(
    "registry_customer_module",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the customer module. */
      id: uuidColumn("id").notNull(),
      /** Slug, `x-` and a name, unique in the tenant; never changes. */
      slug: text("slug").notNull(),
      /** Name shown in the administration and the navigation. */
      name: text("name").notNull(),
      /** What the module is for; empty when none was given. */
      description: text("description").notNull().default(""),
      /** Base URL of the module's server, `https`. */
      url: text("url").notNull(),
      /** `active`, or `disabled` (the module is off: not listed, not served). */
      status: text("status", { enum: ["active", "disabled"] })
        .notNull()
        .default("active"),
      /** When the module was registered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("registry_customer_module_slug").on(table.tenantId, table.slug),
      check("registry_customer_module_slug_form", sql`${table.slug} ~ '^x-[a-z0-9][a-z0-9-]{0,60}$'`),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
