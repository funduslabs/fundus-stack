import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import type { LoadRolesInput } from "../interfaces/LoadRolesInput.ts";
import type { Role } from "../interfaces/Role.ts";
import { tenantCatalogPermissions } from "./tenantCatalogPermissions.ts";
import { toRole } from "./toRole.ts";
import { findRolePermissionIds } from "../repositories/findRolePermissionIds.ts";

/**
 * Completes stored roles with their permissions, in the same order; the
 * built-in `owner` with the whole catalogue of the tenant.
 */
export async function loadRoles(context: RequestContext, input: LoadRolesInput): Promise<Role[]> {
  const permissions = await findRolePermissionIds(input.transaction, {
    roleIds: input.rows.map((row) => row.id),
  });
  const catalogue = input.rows.some((row) => row.builtIn === "owner")
    ? await tenantCatalogPermissions(context, { transaction: input.transaction })
    : undefined;
  return input.rows.map((row) =>
    toRole(context, {
      row,
      permissionIds: permissions.get(row.id) ?? [],
      ...(catalogue === undefined ? {} : { catalogue }),
    }),
  );
}
