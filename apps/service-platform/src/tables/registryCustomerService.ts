import { check, jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import type { FundusManifest } from "@fundusstack/manifest";
import { platformSchema } from "../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../shared/database/uuidColumn.ts";

/**
 * The customer services of a tenant (`Customer services.md`): a service a
 * customer runs itself, registered with a slug that starts with `x-`, the
 * URL of its server, the certificate authority that issued the server
 * certificate and a name for the administration. The slug is unique in the tenant and the same slug may exist
 * in two tenants; row-level security keeps every tenant to its own rows.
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
      manifest: jsonb("manifest").$type<FundusManifest>(),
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
    ],
  )
  .enableRLS();
