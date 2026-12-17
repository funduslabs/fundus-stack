import { boolean, index, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../shared/database/uuidColumn.ts";

/**
 * Direct assignments of roles and permissions to users, teams and service
 * accounts (ADR G-0012 §6.6). SpiceDB holds the same assignments as
 * relationships; this table holds what the API lists (`assignedAt`,
 * `includeSubteams`).
 */
export const accessAssignment = platformSchema
  .table(
    "access_assignment",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** `role` or `permission`. */
      kind: text("kind", { enum: ["role", "permission"] }).notNull(),
      /** Id of the role or the permission (`platform.manage_users`). */
      targetId: text("target_id").notNull(),
      /** `user`, `team` or `service_account`. */
      subjectType: text("subject_type", { enum: ["user", "team", "service_account"] }).notNull(),
      /** Id of the user, team or service account. */
      subjectId: uuidColumn("subject_id").notNull(),
      /** Teams only: whether the assignment also reaches the members of every subteam. */
      includeSubteams: boolean("include_subteams").notNull().default(false),
      /** When the assignment was made or last changed. */
      assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({
        columns: [table.tenantId, table.kind, table.targetId, table.subjectType, table.subjectId],
      }),
      index("access_assignment_subject").on(table.tenantId, table.subjectType, table.subjectId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
