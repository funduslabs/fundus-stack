import { foreignKey, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { oauthGrant } from "./oauthGrant.ts";

/**
 * The authorization codes of a tenant: stored as a hash, single use,
 * short-lived, bound to the grant, the `redirect_uri`, the PKCE challenge
 * and the `nonce`.
 */
export const oauthAuthorizationCode = platformSchema
  .table(
    "oauth_authorization_code",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the code. */
      id: uuidColumn("id").notNull(),
      /** SHA-256 of the code. */
      codeHash: text("code_hash").notNull(),
      /** The grant the code belongs to. */
      grantId: uuidColumn("grant_id").notNull(),
      /** The `redirect_uri` of the authorization request. */
      redirectUri: text("redirect_uri").notNull(),
      /** The PKCE `code_challenge` (S256). */
      codeChallenge: text("code_challenge").notNull(),
      /** The `nonce` of the request, for the ID token. */
      nonce: text("nonce"),
      /** When the code stops working. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When it was exchanged; a second exchange revokes the grant. */
      consumedAt: timestamp("consumed_at", { withTimezone: true }),
      /** When it was issued. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("oauth_authorization_code_hash").on(table.tenantId, table.codeHash),
      foreignKey({
        columns: [table.tenantId, table.grantId],
        foreignColumns: [oauthGrant.tenantId, oauthGrant.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
