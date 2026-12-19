import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * Takes the given permissions out of the roles of the transaction's tenant
 * and from every subject they were given to directly. No permissions,
 * nothing deleted.
 *
 * @param transaction - The transaction of the tenant whose rows are deleted.
 * @param permissionIds - The ids of the permissions, e.g. `x-invoices.approve`.
 */
export async function deletePermissionRows(
  transaction: ITenantTransaction,
  permissionIds: readonly string[],
): Promise<void> {
  if (permissionIds.length === 0) return;
  await transaction.database
    .delete(accessRolePermission)
    .where(
      and(
        eq(accessRolePermission.tenantId, transaction.tenantId),
        inArray(accessRolePermission.permissionId, [...permissionIds]),
      ),
    );
  await transaction.database
    .delete(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, "permission"),
        inArray(accessAssignment.targetId, [...permissionIds]),
      ),
    );
}
