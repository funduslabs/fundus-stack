import { foreignKey, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { directoryTeam } from "./directoryTeam.ts";

/**
 * The direct members of a team: users and service accounts. SpiceDB holds
 * the same memberships (`team#member`) for permission checks.
 */
export const directoryTeamMember = platformSchema
  .table(
    "directory_team_member",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The team. */
      teamId: uuidColumn("team_id").notNull(),
      /** `user` or `service_account`. */
      memberType: text("member_type", { enum: ["user", "service_account"] }).notNull(),
      /** Id of the user or service account. */
      memberId: uuidColumn("member_id").notNull(),
      /** When the member joined the team. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.teamId, table.memberType, table.memberId] }),
      foreignKey({
        columns: [table.tenantId, table.teamId],
        foreignColumns: [directoryTeam.tenantId, directoryTeam.id],
      }).onDelete("cascade"),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
