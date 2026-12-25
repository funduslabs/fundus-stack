import { bigint, boolean, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The users of a tenant.
 */
export const directoryUser = platformSchema
  .table(
    "directory_user",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the user. */
      id: uuidColumn("id").notNull(),
      /** Mail address, lower case, unique in the tenant. */
      email: text("email").notNull(),
      /** Name shown in the platform. */
      displayName: text("display_name").notNull(),
      /** Language of the user; the tenant's `defaultLocale` when null. */
      locale: text("locale", { enum: ["en", "de"] }),
      /** Theme of the console the user chose; null until the user chooses one. */
      theme: text("theme", { enum: ["system", "light", "dark"] }),
      /** `open` for the owner of a demo until they answer whether they want a tour, then the answer; null for everyone who is never asked. */
      tourChoice: text("tour_choice", { enum: ["open", "tour", "exploration"] }),
      /** `active` or `deactivated`. */
      status: text("status", { enum: ["active", "deactivated"] })
        .notNull()
        .default("active"),
      /** May sign in with an email code where SSO is enforced; always needs MFA. */
      isBreakGlass: boolean("break_glass").notNull().default(false),
      /** Id in an identity provider (SCIM). */
      externalId: text("external_id"),
      /** Connector that maintains the user, or null. */
      managedBy: text("managed_by"),
      /** Has at least one active authenticator app; kept by the identity module, which owns them. */
      isMfaEnabled: boolean("mfa_enabled").notNull().default(false),
      /** When the user last signed in. */
      lastSignInAt: timestamp("last_sign_in_at", { withTimezone: true }),
      /** When the user was deleted (pseudonymised, GDPR erasure); null for every other user. */
      deletedAt: timestamp("deleted_at", { withTimezone: true }),
      /** When the user was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the user last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
      /** The ZedToken of the last relationship write of the row's resource, for `at_least_as_fresh` checks. */
      zedToken: text("zed_token"),
      /** The tenant's `authz_generation` the token was stored with; another one makes it stale. */
      zedTokenGeneration: bigint("zed_token_generation", { mode: "number" }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("directory_user_email").on(table.tenantId, table.email),
      uniqueIndex("directory_user_external_id").on(table.tenantId, table.externalId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
