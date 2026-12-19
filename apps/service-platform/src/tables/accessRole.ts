import { bigint, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The roles of a tenant: the built-in `owner`, `admin` and `member`, made
 * with the tenant, and custom ones. SpiceDB holds the role's permissions
 * and assignees for checks; this table holds what the API shows.
 */
export const accessRole = platformSchema
  .table(
    "access_role",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the role. */
      id: uuidColumn("id").notNull(),
      /** Name, unique in the tenant. */
      name: text("name").notNull(),
      /** What the role is for; empty when not set. */
      description: text("description").notNull().default(""),
      /** `owner`, `admin` or `member` for a built-in role, null for a custom one. */
      builtIn: text("built_in", { enum: ["owner", "admin", "member"] }),
      /** When the role was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the role last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
      /** The ZedToken of the last relationship write of the row's resource, for `at_least_as_fresh` checks. */
      zedToken: text("zed_token"),
      /** The tenant's `authz_generation` the token was stored with; another one makes it stale. */
      zedTokenGeneration: bigint("zed_token_generation", { mode: "number" }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("access_role_name").on(table.tenantId, table.name),
      uniqueIndex("access_role_built_in").on(table.tenantId, table.builtIn),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
