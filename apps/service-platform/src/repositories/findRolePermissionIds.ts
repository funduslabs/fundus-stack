import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IRoleIds } from "../interfaces/IRoleIds.ts";
import { accessRolePermission } from "../tables/accessRolePermission.ts";

/**
 * The stored permissions of roles, by role id, each sorted.
 *
 * @param transaction - The tenant transaction the permissions are read in.
 * @param input - The ids of the roles; none queries nothing.
 * @returns The permission ids per role id; a role without permissions is missing from the map.
 */
export async function findRolePermissionIds(
  transaction: ITenantTransaction,
  input: IRoleIds,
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
