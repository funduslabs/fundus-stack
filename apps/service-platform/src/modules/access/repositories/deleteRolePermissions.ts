import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRolePermissions } from "../interfaces/IRolePermissions.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * Removes permissions from a role.
 */
export async function deleteRolePermissions(
  transaction: ITenantTransaction,
  input: IRolePermissions,
): Promise<void> {
  if (input.permissionIds.length === 0) return;
  await transaction.database
    .delete(accessRolePermission)
    .where(
      and(
        eq(accessRolePermission.tenantId, transaction.tenantId),
        eq(accessRolePermission.roleId, input.roleId),
        inArray(accessRolePermission.permissionId, [...input.permissionIds]),
      ),
    );
}
