import { sql } from "drizzle-orm";
import { index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../../shared/database/index.ts";

/**
 * The opaque bearer tokens of a tenant (ADR G-0012 §3): personal access
 * tokens of users and API tokens of service accounts. Only the hash of a
 * token is stored; the secret is shown once, when it is created.
 */
export const identityToken = platformSchema
  .table(
    "identity_token",
    {
      /** The tenant. */
      tenantId: text("tenant_id").notNull(),
      /** Id of the token: `pat_…` (personal access token) or `apt_…` (API token). */
      id: text("id").notNull(),
      /** SHA-256 of the token. */
      tokenHash: text("token_hash").notNull(),
      /** `user` or `service_account`: who the token identifies. */
      principalType: text("principal_type", { enum: ["user", "service_account"] }).notNull(),
      /** The user (`usr_…`) or service account (`sac_…`). */
      subjectId: text("subject_id").notNull(),
      /** Name shown in the platform, unique among the subject's tokens that are not revoked. */
      name: text("name").notNull(),
      /** When the token stops working; null for never. */
      expiresAt: timestamp("expires_at", { withTimezone: true }),
      /** Last request with the token, updated at most every `durations.tokenActivity`. */
      lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
      /** When the token was revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      /** When the token was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("identity_token_hash").on(table.tenantId, table.tokenHash),
      uniqueIndex("identity_token_name")
        .on(table.tenantId, table.subjectId, table.name)
        .where(sql`${table.revokedAt} is null`),
      index("identity_token_subject").on(table.tenantId, table.subjectId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
