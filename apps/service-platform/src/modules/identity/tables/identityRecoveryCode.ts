import { foreignKey, index, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { identityMfaFactor } from "./identityMfaFactor.ts";

/**
 * Single-use recovery codes of an authenticator app, stored as hashes.
 */
export const identityRecoveryCode = platformSchema
  .table(
    "identity_recovery_code",
    {
      /** Tenant of the user, or the operator partition. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the code. */
      id: uuidColumn("id").notNull(),
      /** The authenticator app the code belongs to. */
      factorId: uuidColumn("factor_id").notNull(),
      /** The user or operator, for lookup at sign-in. */
      subjectId: uuidColumn("subject_id").notNull(),
      /** SHA-256 of the normalized code. */
      codeHash: text("code_hash").notNull(),
      /** When the code was spent. */
      usedAt: timestamp("used_at", { withTimezone: true }),
      /** When the code was generated. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      foreignKey({
        columns: [table.tenantId, table.factorId],
        foreignColumns: [identityMfaFactor.tenantId, identityMfaFactor.id],
      }).onDelete("cascade"),
      index("identity_recovery_code_lookup").on(table.tenantId, table.subjectId, table.codeHash),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
