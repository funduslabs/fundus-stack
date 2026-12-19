import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRolePermissions } from "../interfaces/IRolePermissions.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * Adds permissions to a role; those it already contains stay.
 */
export async function insertRolePermissions(
  transaction: ITenantTransaction,
  input: IRolePermissions,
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
