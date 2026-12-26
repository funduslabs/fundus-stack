import { check, jsonb, pgPolicy, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The customer services of a tenant (`Customer services.md`): a service a
 * customer runs itself, registered with a slug that starts with `x-`, the
 * URL of its server, the certificate authority that issued the server
 * certificate and a name for the administration. The slug is unique in the tenant and the same slug may exist
 * in two tenants; row-level security keeps every tenant to its own rows. The
 * manifest worker of any replica claims the services whose manifest is due
 * under the `manifest_worker` policy.
 */
export const registryCustomerService = platformSchema
  .table(
    "registry_customer_service",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the customer service. */
      id: uuidColumn("id").notNull(),
      /** Slug, `x-` and a name, unique in the tenant; never changes. */
      slug: text("slug").notNull(),
      /** Name the administration shows; the slug when none was given. */
      name: text("name").notNull(),
      /** Base URL of the service, `https`. */
      url: text("url").notNull(),
      /** PEM of the certificate authority of the service's server certificate. */
      certificateAuthority: text("certificate_authority").notNull(),
      /** The service account that delivers the events of the service; `null` when it delivers none. */
      serviceAccountId: uuidColumn("service_account_id"),
      /** `active`, or `disabled` (the gateway does not forward calls). */
      status: text("status", { enum: ["active", "disabled"] })
        .notNull()
        .default("active"),
      /**
       * The last valid manifest of the service; its permissions are the customer service's in the tenant's
       * catalogue. `null` until one was fetched.
       */
      manifest: jsonb("manifest").$type<IFundusManifest>(),
      /**
       * What the last reading of the manifest gave: `pending` until the first, `valid`, `invalid` (the last
       * valid manifest stays in use) or `unreachable` (likewise).
       */
      manifestState: text("manifest_state", { enum: ["pending", "valid", "invalid", "unreachable"] })
        .notNull()
        .default("pending"),
      /** Why the last reading was `invalid` or `unreachable`; `null` otherwise. */
      manifestReason: text("manifest_reason"),
      /** When a valid manifest was last fetched; `null` until one was. */
      manifestFetchedAt: timestamp("manifest_fetched_at", { withTimezone: true }),
      /** When the manifest was last read, whatever the outcome; `null` makes it due at once. */
      manifestCheckedAt: timestamp("manifest_checked_at", { withTimezone: true }),
      /** Until when a replica's manifest worker holds the service; `null` when none does. */
      manifestLockedUntil: timestamp("manifest_locked_until", { withTimezone: true }),
      /** When the service was registered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("registry_customer_service_slug").on(table.tenantId, table.slug),
      uniqueIndex("registry_customer_service_service_account").on(table.tenantId, table.serviceAccountId),
      check("registry_customer_service_slug_form", sql`${table.slug} ~ '^x-[a-z0-9][a-z0-9-]{0,60}$'`),
      tenantIsolationPolicy(),
      pgPolicy("manifest_worker", {
        as: "permissive",
        for: "all",
        using: sql`current_setting('app.manifest_worker', true) = 'on'`,
        withCheck: sql`current_setting('app.manifest_worker', true) = 'on'`,
      }),
    ],
  )
  .enableRLS();
