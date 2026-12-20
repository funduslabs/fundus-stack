import {
  boolean,
  index,
  integer,
  jsonb,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { sessionPurgePolicies } from "../../../repositories/sessionPurgePolicies.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * Browser sessions of users (in their tenant) and of operators (in the
 * operator partition). The cookie holds an opaque token; only its hash is
 * stored.
 */
export const identitySession = platformSchema
  .table(
    "identity_session",
    {
      /** Tenant of the user, or the operator partition. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the session. */
      id: uuidColumn("id").notNull(),
      /** SHA-256 of the session token in the cookie. */
      tokenHash: text("token_hash").notNull(),
      /** `user` or `operator`. */
      principalType: text("principal_type", { enum: ["user", "operator"] }).notNull(),
      /** The user or operator. */
      subjectId: uuidColumn("subject_id").notNull(),
      /** Address the session was signed in with. */
      email: text("email").notNull(),
      /** How the session was signed in: `email_code`, or `sso` with an identity provider of the tenant. */
      method: text("method", { enum: ["email_code", "sso"] }).notNull(),
      /** The identity provider of a session from a single sign-on. */
      identityProviderId: uuidColumn("identity_provider_id"),
      /** The authentication methods (`amr`) the identity provider reported for a single sign-on; null otherwise. */
      amr: jsonb("amr").$type<readonly string[]>(),
      /** An authenticator or recovery code was verified. */
      hasMfa: boolean("mfa").notNull(),
      /** Signed in as a break-glass account. */
      isBreakGlass: boolean("break_glass").notNull().default(false),
      /** Last time a factor was proven: the sign-in or a reauthentication. */
      authenticatedAt: timestamp("authenticated_at", { withTimezone: true }).notNull(),
      /** Last request with the session, updated at most every `durations.sessionActivity`. */
      lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull(),
      /** When the session ends (`durations.session` after the sign-in). */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When the session was signed out or revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      /** Wrong codes at `reauthenticate` since the last good one. */
      reauthenticationFailures: integer("reauthentication_failures").notNull().default(0),
      /** User agent of the browser that signed in. */
      userAgent: text("user_agent"),
      /** Address of the last request, shortened to /24 (IPv4) or /48 (IPv6). */
      ipAddress: text("ip_address"),
      /** When the session was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("identity_session_token").on(table.tenantId, table.tokenHash),
      index("identity_session_subject").on(table.tenantId, table.subjectId),
      tenantIsolationPolicy(),
      ...sessionPurgePolicies(),
    ],
  )
  .enableRLS();
