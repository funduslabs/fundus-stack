import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RolePermissionsInput } from "../interfaces/RolePermissionsInput.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * Adds permissions to a role; those it already contains stay.
 */
export async function insertRolePermissions(
  transaction: TenantTransaction,
  input: RolePermissionsInput,
): Promise<void> {
  if (input.permissionIds.length === 0) return;
  await transaction.database
    .insert(accessRolePermission)
    .values(
      input.permissionIds.map((permissionId) => ({
        tenantId: transaction.tenantId,
        roleId: input.roleId,
        permissionId,
      })),
    )
    .onConflictDoNothing();
}
