import { bigint, foreignKey, index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";
import { directoryUser } from "./directoryUser.ts";

/**
 * The service accounts of a tenant: non-human principals with an owner, a
 * status and an optional expiry. They sign in with
 * client secrets or public keys and get access tokens, which the identity
 * module keeps.
 */
export const directoryServiceAccount = platformSchema
  .table(
    "directory_service_account",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the service account. */
      id: uuidColumn("id").notNull(),
      /** Name shown in the platform, unique in the tenant. */
      name: text("name").notNull(),
      /** What the account is for; empty when not set. */
      description: text("description").notNull().default(""),
      /** `active` or `suspended` as set; an expired account is shown as `suspended`. */
      status: text("status", { enum: ["active", "suspended"] })
        .notNull()
        .default("active"),
      /** The user responsible for the account. */
      ownerId: uuidColumn("owner_id").notNull(),
      /** When the account stops working; null for never. */
      expiresAt: timestamp("expires_at", { withTimezone: true }),
      /** When the account was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the account last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
      /** The ZedToken of the last relationship write of the row's resource, for `at_least_as_fresh` checks. */
      zedToken: text("zed_token"),
      /** The tenant's `authz_generation` the token was stored with; another one makes it stale. */
      zedTokenGeneration: bigint("zed_token_generation", { mode: "number" }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("directory_service_account_name").on(table.tenantId, table.name),
      index("directory_service_account_owner").on(table.tenantId, table.ownerId),
      foreignKey({
        columns: [table.tenantId, table.ownerId],
        foreignColumns: [directoryUser.tenantId, directoryUser.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
