import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RoleInTransactionInput } from "../interfaces/RoleInTransactionInput.ts";
import { lockRoleRow } from "../repositories/lockRoleRow.ts";
import { loadRoles } from "./loadRoles.ts";

/**
 * Loads and locks a role the principal may change
 * (`platform.manage_access`); `undefined` when it is missing or denied,
 * which both answer `404`.
 */
export async function lockManageableRole(
  context: RequestContext,
  input: RoleInTransactionInput,
): Promise<Role | undefined> {
  const row = await lockRoleRow(input.transaction, input);
  if (row === undefined) return undefined;
  if (!(await hasTenantPermission(context, { permission: "platform.manage_access" }))) return undefined;
  const [role] = await loadRoles(context, { transaction: input.transaction, rows: [row] });
  return role;
}
