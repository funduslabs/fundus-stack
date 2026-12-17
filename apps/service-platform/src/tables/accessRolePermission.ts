import { foreignKey, primaryKey, text } from "drizzle-orm/pg-core";
import { platformSchema } from "../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../shared/database/uuidColumn.ts";
import { accessRole } from "./accessRole.ts";

/**
 * The permissions a role contains. The built-in `owner` has no rows: it
 * holds every permission.
 */
export const accessRolePermission = platformSchema
  .table(
    "access_role_permission",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The role. */
      roleId: uuidColumn("role_id").notNull(),
      /** Permission id, `<slug>.<name>`. */
      permissionId: text("permission_id").notNull(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.roleId, table.permissionId] }),
      foreignKey({
        columns: [table.tenantId, table.roleId],
        foreignColumns: [accessRole.tenantId, accessRole.id],
      }).onDelete("cascade"),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
