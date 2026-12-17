import { boolean, check, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The local modules of the users of a tenant (`Module federation.md`, Local
 * modules for development): a module a developer runs on their own machine,
 * with a slug and the `localhost` or `127.0.0.1` address with a port that
 * the browser loads it from. It belongs to one user and is never visible to
 * another. The slug is unique per user; row-level security keeps every
 * tenant to its own rows.
 */
export const registryLocalModule = platformSchema
  .table(
    "registry_local_module",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the local module. */
      id: uuidColumn("id").notNull(),
      /** The user the module belongs to. */
      userId: uuidColumn("user_id").notNull(),
      /** Slug of the module it replaces or of a new module; never changes. */
      slug: text("slug").notNull(),
      /** Address of the module, `http` or `https`, host `localhost` or `127.0.0.1`, with a port. */
      url: text("url").notNull(),
      /** Whether the module is switched on for the user. */
      enabled: boolean("enabled").notNull().default(true),
      /** When the module was entered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("registry_local_module_user_slug").on(table.tenantId, table.userId, table.slug),
      check("registry_local_module_slug_form", sql`${table.slug} ~ '^[a-z][a-z0-9]*(-[a-z0-9]+)*$'`),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
