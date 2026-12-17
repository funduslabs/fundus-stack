import { boolean, check, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { platformSchema } from "../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../shared/database/uuidColumn.ts";

/**
 * The gateway routes of a tenant (note "Connector request flow", Route
 * through the API gateway): a service of the installation opens a target
 * outside the installation to the signed-in callers of the tenant at
 * `/api/<service>/v1/proxy/<target>/…`. The service registers it, always
 * below its own slug; the route is off until it is switched on. The target
 * is unique per service in the tenant, and row-level security keeps every
 * tenant to its own rows.
 */
export const registryGatewayRoute = platformSchema
  .table(
    "registry_gateway_route",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the route. */
      id: uuidColumn("id").notNull(),
      /** Slug of the service of the installation that registered it; never changes. */
      service: text("service").notNull(),
      /** Name of the target, the path segment after `proxy/`, unique per service; never changes. */
      target: text("target").notNull(),
      /** Base URL of the target, `https`. */
      url: text("url").notNull(),
      /** PEM of the certificate authority of the target's server certificate; `null` for a public one. */
      certificateAuthority: text("certificate_authority"),
      /** Whether the gateway forwards calls; off when registered unless switched on. */
      isEnabled: boolean("is_enabled").notNull().default(false),
      /** When the route was registered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("registry_gateway_route_target").on(table.tenantId, table.service, table.target),
      check("registry_gateway_route_target_form", sql`${table.target} ~ '^[a-z][a-z0-9-]{0,62}$'`),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
