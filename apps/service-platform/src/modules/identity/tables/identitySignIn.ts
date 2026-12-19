import { integer, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { sessionPurgePolicies } from "../../../repositories/sessionPurgePolicies.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * Sign-ins in progress: one row per started sign-in, of a user in its
 * tenant or of an operator in the operator partition
 * (`OPERATOR_PARTITION`). An email-code sign-in has a row also for an
 * address that cannot sign in (`subject_id` null), so the answers look the
 * same. A single sign-on keeps the hash of its `state`, its `nonce` and its
 * PKCE verifier until the browser comes back from the identity provider.
 */
export const identitySignIn = platformSchema
  .table(
    "identity_sign_in",
    {
      /** Tenant of the user, or the operator partition. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the sign-in. */
      id: uuidColumn("id").notNull(),
      /** `user` or `operator`. */
      principalType: text("principal_type", { enum: ["user", "operator"] }).notNull(),
      /** The address as entered, lower case; for a single sign-on the user's, once it completed. */
      email: text("email"),
      /** `email_code`, or `sso` with an identity provider of the tenant. */
      method: text("method", { enum: ["email_code", "sso"] })
        .notNull()
        .default("email_code"),
      /** The user or operator signing in; null when the address cannot sign in. */
      subjectId: uuidColumn("subject_id"),
      /** `code_sent`, `sso_pending`, `mfa_required`, `mfa_enrollment_required`, `completed`, `failed` or `expired`. */
      status: text("status", {
        enum: [
          "code_sent",
          "sso_pending",
          "mfa_required",
          "mfa_enrollment_required",
          "completed",
          "failed",
          "expired",
        ],
      }).notNull(),
      /** `scrypt` hash of the emailed code; null when no code was sent. */
      codeHash: text("code_hash"),
      /** Wrong codes left before the sign-in fails. */
      attemptsRemaining: integer("attempts_remaining").notNull(),
      /** Resends of the code left. */
      resendsRemaining: integer("resends_remaining").notNull(),
      /** When the code may be sent again; null once no resend is left or the code is verified. */
      resendAvailableAt: timestamp("resend_available_at", { withTimezone: true }),
      /** When the emailed code, and so the sign-in, expires. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** Hash of the interaction cookie of the browser that started the sign-in. */
      interactionHash: text("interaction_hash").notNull(),
      /** The authenticator app being enrolled in `mfa_enrollment_required`. */
      pendingFactorId: uuidColumn("pending_factor_id"),
      /** The identity provider of a single sign-on. */
      identityProviderId: uuidColumn("identity_provider_id"),
      /** SHA-256 of the `state` of a single sign-on; null once the browser came back. */
      stateHash: text("state_hash"),
      /** The `nonce` the ID token of a single sign-on must carry; null once the browser came back. */
      nonce: text("nonce"),
      /** The PKCE verifier of a single sign-on; null once the browser came back. */
      codeVerifier: text("code_verifier"),
      /** Where the browser goes after a single sign-on, a path of the tenant's origin. */
      returnTo: text("return_to"),
      /** The session the completed sign-in created. */
      sessionId: uuidColumn("session_id"),
      /** When the sign-in started. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the sign-in last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("identity_sign_in_state").on(table.tenantId, table.stateHash),
      tenantIsolationPolicy(),
      ...sessionPurgePolicies(),
    ],
  )
  .enableRLS();
