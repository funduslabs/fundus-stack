import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { RoleInTransactionInput } from "../interfaces/RoleInTransactionInput.ts";
import { lockRoleRow } from "../repositories/lockRoleRow.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Loads and locks a role the principal may change
 * (`platform.manage_access`); `undefined` when it is missing (`404`); a missing permission is `403`.
 */
export async function lockManageableRole(
  context: RequestContext,
  input: RoleInTransactionInput,
): Promise<Role | undefined> {
  const row = await lockRoleRow(input.transaction, input);
  if (row === undefined) return undefined;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_access" }));
  const [role] = orThrowHttpError(await loadRoles(context, { transaction: input.transaction, rows: [row] }));
  return role;
}
