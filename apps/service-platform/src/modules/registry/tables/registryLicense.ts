import { sql } from "drizzle-orm";
import { boolean, jsonb, pgPolicy, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../../shared/database/index.ts";
import type { LicenseLimits } from "../interfaces/LicenseLimits.ts";
import type { LicenseStatus } from "../interfaces/LicenseStatus.ts";

/**
 * The product licenses of a tenant (ADR G-0012 §12): one per tenant and
 * product for the tenant's whole life, renewed rather than replaced. The
 * license sweeper of any replica finds licenses whose time ran out under
 * the `license_sweeper` policy; everything else reads and writes them
 * under `tenant_isolation`.
 */
export const registryLicense = platformSchema
  .table(
    "registry_license",
    {
      /** The tenant. */
      tenantId: text("tenant_id").notNull(),
      /** Id of the license, `lic_…`. */
      id: text("id").notNull(),
      /** Slug of the product. */
      product: text("product").notNull(),
      /** Id of the plan. */
      plan: text("plan").notNull(),
      /** Status as last set; a trial or a cancellation past its end is shown as `expired`. */
      status: text("status").$type<LicenseStatus>().notNull(),
      /** Who created it: `self_service` or `operator`. */
      source: text("source", { enum: ["self_service", "operator"] }).notNull(),
      /** End of the trial; null without one. */
      trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
      /** When access ends; null: open-ended. */
      endsAt: timestamp("ends_at", { withTimezone: true }),
      /** When it was cancelled last; null when not cancelled. */
      cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
      /** When it expired; null while it gives access. */
      expiredAt: timestamp("expired_at", { withTimezone: true }),
      /** Until when the product keeps the tenant's data after expiry. */
      dataRetainedUntil: timestamp("data_retained_until", { withTimezone: true }),
      /** When `license.data_purge_due` was emitted for the current expiry; null before. */
      dataPurgeDueAt: timestamp("data_purge_due_at", { withTimezone: true }),
      /** An operator's override of the plan's limits; null: the plan's. */
      limits: jsonb("limits").$type<LicenseLimits>(),
      /** Whether the tenant ever had a trial of the product. */
      hadTrial: boolean("had_trial").notNull().default(false),
      /** Type of the principal who acquired it: `users` or `service-accounts`. */
      acquiredByType: text("acquired_by_type"),
      /** Id of the principal who acquired it. */
      acquiredById: text("acquired_by_id"),
      /** When it was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("registry_license_product").on(table.tenantId, table.product),
      tenantIsolationPolicy(),
      pgPolicy("license_sweeper", {
        as: "permissive",
        for: "select",
        using: sql`current_setting('app.license_sweeper', true) = 'on'`,
      }),
    ],
  )
  .enableRLS();
