import { foreignKey, index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { oauthGrant } from "./oauthGrant.ts";

/**
 * The OAuth access and refresh tokens of a tenant: opaque, stored as a
 * hash, issued from a grant. A refresh token is rotated on use; presenting
 * a rotated one revokes the grant.
 */
export const oauthToken = platformSchema
  .table(
    "oauth_token",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the token. */
      id: uuidColumn("id").notNull(),
      /** SHA-256 of the token. */
      tokenHash: text("token_hash").notNull(),
      /** The grant it was issued from. */
      grantId: uuidColumn("grant_id").notNull(),
      /** `access` or `refresh`. */
      kind: text("kind", { enum: ["access", "refresh"] }).notNull(),
      /** When it stops working. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When a refresh token was exchanged for the next one. */
      rotatedAt: timestamp("rotated_at", { withTimezone: true }),
      /** When it was revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      /** When it was issued. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("oauth_token_hash").on(table.tenantId, table.tokenHash),
      index("oauth_token_grant").on(table.tenantId, table.grantId),
      foreignKey({
        columns: [table.tenantId, table.grantId],
        foreignColumns: [oauthGrant.tenantId, oauthGrant.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
