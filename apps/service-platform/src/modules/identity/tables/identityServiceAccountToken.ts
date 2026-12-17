import { index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The opaque access tokens (`fcat_…`) that service accounts of a tenant
 * got with `client_credentials`: short-lived, bound to one audience (the
 * platform or a product), issued without a refresh token, stored only as a
 * hash. Revoking the credential that signed in, or ending the service
 * account, ends them.
 */
export const identityServiceAccountToken = platformSchema
  .table(
    "identity_service_account_token",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the token. */
      id: uuidColumn("id").notNull(),
      /** SHA-256 of the token. */
      tokenHash: text("token_hash").notNull(),
      /** The service account. */
      serviceAccountId: uuidColumn("service_account_id").notNull(),
      /** The credential it signed in with. */
      credentialId: uuidColumn("credential_id").notNull(),
      /** The one receiver the token is bound to: `platform` or the slug of a product. */
      audience: text("audience").notNull(),
      /** When it stops working. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When it was revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      /** When it was issued. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("identity_service_account_token_hash").on(table.tenantId, table.tokenHash),
      index("identity_service_account_token_account").on(table.tenantId, table.serviceAccountId),
      index("identity_service_account_token_credential").on(table.tenantId, table.credentialId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
