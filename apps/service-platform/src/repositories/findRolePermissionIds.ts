import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { RoleIdsInput } from "../interfaces/RoleIdsInput.ts";
import { accessRolePermission } from "../tables/accessRolePermission.ts";

/**
 * The stored permissions of roles, by role id, each sorted.
 */
export async function findRolePermissionIds(
  transaction: TenantTransaction,
  input: RoleIdsInput,
): Promise<Map<string, string[]>> {
  const byRole = new Map<string, string[]>();
  if (input.roleIds.length === 0) return byRole;
  const rows = await transaction.database
    .select()
    .from(accessRolePermission)
    .where(
      and(
        eq(accessRolePermission.tenantId, transaction.tenantId),
        inArray(accessRolePermission.roleId, [...input.roleIds]),
      ),
    )
    .orderBy(accessRolePermission.permissionId);
  for (const row of rows) byRole.set(row.roleId, [...(byRole.get(row.roleId) ?? []), row.permissionId]);
  return byRole;
}
