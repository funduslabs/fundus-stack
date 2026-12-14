import { bigint, index, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema, tenantIsolationPolicy } from "../../../shared/database/index.ts";

/**
 * Authenticator apps (TOTP) of users and operators. The secret is
 * encrypted with the data key of the tenant (of the installation for operators),
 * bound to tenant and row.
 */
export const identityMfaFactor = platformSchema
  .table(
    "identity_mfa_factor",
    {
      /** Tenant of the user, or the operator partition. */
      tenantId: text("tenant_id").notNull(),
      /** Id of the factor, `mfa_…`. */
      id: text("id").notNull(),
      /** The user (`usr_…`) or operator (`opr_…`) it belongs to. */
      subjectId: text("subject_id").notNull(),
      /** Name the owner gave it. */
      name: text("name").notNull(),
      /** The base32 TOTP secret, encrypted. */
      secret: text("secret").notNull(),
      /** `pending` until its first code is verified, then `active`. */
      status: text("status", { enum: ["pending", "active"] }).notNull(),
      /** Time step counter of the last accepted code; codes up to it are refused. */
      lastUsedCounter: bigint("last_used_counter", { mode: "number" }),
      /** When it was added. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When its first code was verified. */
      activatedAt: timestamp("activated_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      index("identity_mfa_factor_subject").on(table.tenantId, table.subjectId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
