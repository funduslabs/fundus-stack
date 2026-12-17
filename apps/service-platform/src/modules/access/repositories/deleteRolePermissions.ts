import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RolePermissionsInput } from "../interfaces/RolePermissionsInput.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * Removes permissions from a role.
 */
export async function deleteRolePermissions(
  transaction: TenantTransaction,
  input: RolePermissionsInput,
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
