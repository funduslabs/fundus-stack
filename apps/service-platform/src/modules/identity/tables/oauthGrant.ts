import { foreignKey, index, jsonb, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { oauthApplication } from "./oauthApplication.ts";

/**
 * The grants of a tenant: one authorization of an application by a user,
 * from which its code, access and refresh tokens are issued. Revoking it
 * ends every token of it.
 */
export const oauthGrant = platformSchema
  .table(
    "oauth_grant",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the grant. */
      id: uuidColumn("id").notNull(),
      /** The user. */
      userId: uuidColumn("user_id").notNull(),
      /** The application. */
      applicationId: uuidColumn("application_id").notNull(),
      /** The `resource` (RFC 8707); null for sign-in only. */
      resource: text("resource"),
      /** Slug of the product of `resource`. */
      product: text("product"),
      /** Identity claims granted (`openid`, `profile`, `email`). */
      claims: jsonb("claims").$type<readonly string[]>().notNull(),
      /** When the user authenticated (`auth_time`). */
      authenticatedAt: timestamp("authenticated_at", { withTimezone: true }).notNull(),
      /** Authentication methods (`amr`). */
      amr: jsonb("amr").$type<readonly string[]>().notNull(),
      /** The browser session the user authorized in. */
      sessionId: uuidColumn("session_id").notNull(),
      /** When it was granted. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it was revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      /** Why: `revoked`, `reuse_detected`, `consent_revoked`, `application_blocked`, `user_deactivated`, `user_deleted`. */
      revokedReason: text("revoked_reason"),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      index("oauth_grant_user_application").on(table.tenantId, table.userId, table.applicationId),
      foreignKey({
        columns: [table.tenantId, table.applicationId],
        foreignColumns: [oauthApplication.tenantId, oauthApplication.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
