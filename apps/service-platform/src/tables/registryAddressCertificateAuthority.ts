import { boolean, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The certificate authorities of addresses of a tenant (note "API gateway",
 * Certificate authorities of customers): a service of the installation
 * registers the authority that issued the server certificate of an `https`
 * origin, and the proxy trusts it for calls of this tenant to exactly that
 * origin. An entry without an authority is for a server with a certificate of
 * a public one. An origin has one entry per tenant, whichever service
 * registered it, so no service widens or replaces what another one trusts
 * there. The proxy calls no blocked origin.
 * Row-level security keeps every tenant to its own rows.
 */
export const registryAddressCertificateAuthority = platformSchema
  .table(
    "registry_address_certificate_authority",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the entry. */
      id: uuidColumn("id").notNull(),
      /** Slug of the service of the installation that registered it; never changes. */
      service: text("service").notNull(),
      /** The origin as the URL standard serializes it: `https`, host and any port but 443; never changes. */
      origin: text("origin").notNull(),
      /** PEM of the certificate authority of the server certificate; `null`: a public authority. */
      certificateAuthority: text("certificate_authority"),
      /** Whether the proxy refuses every call of the tenant to the origin. */
      isBlocked: boolean("is_blocked").notNull().default(false),
      /** When the entry was registered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("registry_address_certificate_authority_origin").on(table.tenantId, table.origin),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
