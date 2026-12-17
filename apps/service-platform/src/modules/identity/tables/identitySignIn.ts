import { integer, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { sessionPurgePolicies } from "../../../shared/database/sessionPurgePolicies.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

/**
 * Passwordless sign-ins in progress (ADR G-0012 §3.3): one row per started
 * sign-in, of a user in its tenant or of an operator in the operator
 * partition (`operatorPartition`). A row exists also for an address that
 * cannot sign in (`subject_id` null), so the answers look the same.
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
      /** The address as entered, lower case. */
      email: text("email").notNull(),
      /** The user or operator signing in; null when the address cannot sign in. */
      subjectId: uuidColumn("subject_id"),
      /** `code_sent`, `mfa_required`, `mfa_enrollment_required`, `completed`, `failed` or `expired`. */
      status: text("status", {
        enum: ["code_sent", "mfa_required", "mfa_enrollment_required", "completed", "failed", "expired"],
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
      /** The session the completed sign-in created. */
      sessionId: uuidColumn("session_id"),
      /** When the sign-in started. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the sign-in last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      tenantIsolationPolicy(),
      ...sessionPurgePolicies(),
    ],
  )
  .enableRLS();
