import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { LoadRolesInput } from "../interfaces/LoadRolesInput.ts";
import type { Role } from "../interfaces/Role.ts";
import { toRole } from "../mappers/toRole.ts";
import { findRolePermissionIds } from "../repositories/findRolePermissionIds.ts";

/**
 * Completes stored roles with their permissions, in the same order.
 */
export async function loadRoles(context: RequestContext, input: LoadRolesInput): Promise<Role[]> {
  const permissions = await findRolePermissionIds(input.transaction, {
    roleIds: input.rows.map((row) => row.id),
  });
  return input.rows.map((row) => toRole(context, { row, permissionIds: permissions.get(row.id) ?? [] }));
}
