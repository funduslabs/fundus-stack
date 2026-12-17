import { sql } from "drizzle-orm";
import { index, jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import type { JWK } from "jose";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * The credentials with which a service account of a tenant signs in as an
 * OAuth client (policy § 9.2 (4)): client secrets (`client_secret_basic`)
 * and public keys (`private_key_jwt`). The `client_id` is the id of the
 * service account. Only the hash of a secret is stored; the secret is
 * shown once, when it is created. At most two credentials of an account are
 * open at a time, so that they can be rotated.
 */
export const identityServiceAccountCredential = platformSchema
  .table(
    "identity_service_account_credential",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the credential. */
      id: uuidColumn("id").notNull(),
      /** The service account, which is also the `client_id`. */
      serviceAccountId: uuidColumn("service_account_id").notNull(),
      /** `secret` for a client secret, `key` for a public key. */
      kind: text("kind", { enum: ["secret", "key"] }).notNull(),
      /** Name shown in the platform, unique among the account's credentials that are not revoked. */
      name: text("name").notNull(),
      /** SHA-256 of the client secret; null for a key. */
      secretHash: text("secret_hash"),
      /** The public key (RSA or EC) of a key; null for a secret. */
      publicKey: jsonb("public_key").$type<JWK>(),
      /** Last time it signed in, updated whenever it gets an access token. */
      lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
      /** When it was revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      /** When it was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("identity_service_account_credential_name")
        .on(table.tenantId, table.serviceAccountId, table.name)
        .where(sql`${table.revokedAt} is null`),
      index("identity_service_account_credential_account").on(table.tenantId, table.serviceAccountId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
