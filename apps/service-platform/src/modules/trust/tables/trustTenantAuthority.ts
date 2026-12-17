import { integer, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The certificate authority of each tenant (note "API gateway", section
 * mTLS): it signs the client certificates with which the gateway reaches
 * the servers of that tenant, and nothing else. It stays the same for the
 * life of the tenant, so a customer's server trusts it once. Its private
 * key is encrypted with the data key of the tenant; the gateway's client
 * keys are never stored.
 */
export const trustTenantAuthority = platformSchema
  .table(
    "trust_tenant_authority",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The generation of the authority: `1`, the one authority of the tenant; a later one would replace it. */
      generation: integer("generation").notNull().default(1),
      /** The self-signed certificate of the authority as PEM, the one a customer's server trusts. */
      certificate: text("certificate").notNull(),
      /** The private key as PKCS #8 PEM, encrypted with the data key of the tenant. */
      privateKey: text("private_key").notNull(),
      /** When the authority was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.generation] }), tenantIsolationPolicy()],
  )
  .enableRLS();
