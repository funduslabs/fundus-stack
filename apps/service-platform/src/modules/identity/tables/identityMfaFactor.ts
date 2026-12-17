import { bigint, index, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";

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
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the factor. */
      id: uuidColumn("id").notNull(),
      /** The user or operator it belongs to. */
      subjectId: uuidColumn("subject_id").notNull(),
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
