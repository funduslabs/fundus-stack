import { foreignKey, jsonb, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { oauthApplication } from "./oauthApplication.ts";

/**
 * The pending authorizations of a tenant: an authorization request that
 * waits for the user's decision on the consent screen, bound to the
 * browser session that made it, with everything the code will be bound to.
 */
export const oauthAuthorization = platformSchema
  .table(
    "oauth_authorization",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the authorization. */
      id: uuidColumn("id").notNull(),
      /** The browser session that made the request; only it reads and decides. */
      sessionId: uuidColumn("session_id").notNull(),
      /** The signed-in user. */
      userId: uuidColumn("user_id").notNull(),
      /** The application. */
      applicationId: uuidColumn("application_id").notNull(),
      /** The `redirect_uri` of the request. */
      redirectUri: text("redirect_uri").notNull(),
      /** The `state` of the request, returned unchanged. */
      state: text("state"),
      /** The PKCE `code_challenge` (S256). */
      codeChallenge: text("code_challenge").notNull(),
      /** The `resource` of the request; null for sign-in only. */
      resource: text("resource"),
      /** Slug of the product of `resource`. */
      product: text("product"),
      /** Identity claims requested (`openid`, `profile`, `email`). */
      claims: jsonb("claims").$type<readonly string[]>().notNull(),
      /** The `nonce` of the request. */
      nonce: text("nonce"),
      /** When the user authenticated (`auth_time`). */
      authenticatedAt: timestamp("authenticated_at", { withTimezone: true }).notNull(),
      /** Authentication methods (`amr`). */
      amr: jsonb("amr").$type<readonly string[]>().notNull(),
      /** `pending` until the user decides, then `approved` or `denied`. */
      status: text("status", { enum: ["pending", "approved", "denied"] })
        .notNull()
        .default("pending"),
      /** When the consent screen stops accepting a decision. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When the request was made. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      foreignKey({
        columns: [table.tenantId, table.applicationId],
        foreignColumns: [oauthApplication.tenantId, oauthApplication.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
