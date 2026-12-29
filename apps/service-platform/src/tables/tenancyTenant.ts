import { sql } from "drizzle-orm";
import { bigint, boolean, check, integer, jsonb, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { uuidColumn } from "./uuidColumn.ts";
import { platformSchema } from "./platformSchema.ts";
import type { ITenantSettings } from "../interfaces/ITenantSettings.ts";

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
     * `active`; `suspended`, `deletion_due` (suspended and marked for
     * deletion) and `being_deleted` by operators. Only an `active` tenant is
     * served; a `being_deleted` one also answers the services that confirm
     * its deletion.
     */
    status: text("status", {
      enum: ["setting_up", "active", "suspended", "deletion_due", "being_deleted"],
    })
      .notNull()
      .default("active"),
    /** When an operator marked the tenant for deletion; null while it is not marked. */
    markedForDeletionAt: timestamp("marked_for_deletion_at", { withTimezone: true }),
    /** When `platform.tenant.purge_due` was last emitted for the tenant being deleted. */
    purgeDueAt: timestamp("purge_due_at", { withTimezone: true }),
    /** When operators were last reminded that the tenant waits to be deleted; null before the first reminder. */
    deletionRemindedAt: timestamp("deletion_reminded_at", { withTimezone: true }),
    /** Language for users who chose none. */
    defaultLocale: text("default_locale", { enum: ["en", "de"] })
      .notNull()
      .default("en"),
    /** Settings of the tenant's admins, defaults applied. */
    settings: jsonb("settings")
      .$type<ITenantSettings>()
      .notNull()
      .default({
        serviceAccounts: { onOwnerDeactivated: "suspend" },
        security: { isMfaRequired: false, isSsoEnforced: false, isJustInTimeProvisioningEnabled: false },
      }),
    /**
     * Whether `platform.setup` created the tenant: the only one later starts
     * change (its address). At most one tenant of the installation.
     */
    isFromSetup: boolean("from_setup").notNull().default(false),
    /**
     * Whether the tenant is a demo, a tenant with an end date. Set when it is
     * created and never changed: the trigger `tenancy_tenant_demo_mark` of
     * migration 0051 refuses it.
     */
    isDemo: boolean("is_demo").notNull().default(false),
    /** When a demo ends; null for every other tenant. Nothing happens by itself then. */
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    /**
     * How far a demo that a service fills with example data is: `filling`,
     * `closing` (nobody acts any more), then `handed_over` to its owner;
     * every other tenant is `handed_over`. Only forward: the trigger
     * `tenancy_tenant_phase_forward` of migration 0052 refuses the rest.
     */
    phase: text("phase", { enum: ["filling", "closing", "handed_over"] })
      .notNull()
      .default("handed_over"),
    /** When the filling of a demo ended; stays set after the hand-over, null for a tenant that was never filled. */
    closedAt: timestamp("closed_at", { withTimezone: true }),
    /** The invented owner of a demo until it is handed over. */
    exampleOwnerId: uuidColumn("example_owner_id"),
    /**
     * When a demo was handed over; one an operator created counts from its
     * creation. Written once: the trigger `tenancy_tenant_demo_history` of
     * migration 0057 refuses another time, and one for a demo that is handed
     * over already. Null before, for every other tenant and for a demo whose
     * hand-over is older than the column.
     */
    handedOverAt: timestamp("handed_over_at", { withTimezone: true }),
    /**
     * How many real people ever got an account in a demo, only a number: the
     * trigger `tenancy_tenant_demo_history` lets it only rise. Null for every
     * other tenant and for a demo that is older than the column.
     */
    peopleCount: integer("people_count"),
    /** When the tenant was created. */
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** When the tenant was last changed. */
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    /** Raised by every relationship change of the tenant beyond the links of a new resource; older stored tokens are stale. */
    authzGeneration: bigint("authz_generation", { mode: "number" }).notNull().default(0),
    /** The ZedToken of the membership change that set `authz_generation`; `null` after a change applied outside the outbox. */
    zedToken: text("zed_token"),
  },
  (table) => [
    uniqueIndex("tenancy_tenant_slug").on(table.slug),
    uniqueIndex("tenancy_tenant_host").on(table.host),
    uniqueIndex("tenancy_tenant_from_setup")
      .on(table.isFromSetup)
      .where(sql`${table.isFromSetup}`),
    check("tenancy_tenant_demo_expiry", sql`${table.isDemo} = (${table.expiresAt} is not null)`),
    check("tenancy_tenant_demo_phase", sql`${table.isDemo} or ${table.phase} = 'handed_over'`),
    check(
      "tenancy_tenant_closed_at",
      sql`(${table.closedAt} is null or ${table.isDemo}) and (${table.phase} <> 'filling' or ${table.closedAt} is null) and (${table.phase} <> 'closing' or ${table.closedAt} is not null)`,
    ),
    check(
      "tenancy_tenant_handed_over_at",
      sql`${table.handedOverAt} is null or (${table.isDemo} and ${table.phase} = 'handed_over')`,
    ),
    check(
      "tenancy_tenant_people_count",
      sql`${table.peopleCount} is null or (${table.isDemo} and ${table.peopleCount} >= 0)`,
    ),
    check(
      "tenancy_tenant_example_owner",
      sql`${table.exampleOwnerId} is null or ${table.phase} <> 'handed_over'`,
    ),
  ],
);
