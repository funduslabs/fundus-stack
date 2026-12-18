import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { RoleInTransactionInput } from "../interfaces/RoleInTransactionInput.ts";
import { lockRoleRow } from "../repositories/lockRoleRow.ts";
import { loadRoles } from "../../../services/loadRoles.ts";

/**
 * Loads and locks a role the principal may change
 * (`platform.manage_access`).
 *
 * @param context - The request.
 * @param input - The role and the transaction.
 * @returns The role, `undefined` when it is missing (`404`), or the `403` of a missing permission.
 */
export async function lockManageableRole(
  context: RequestContext,
  input: RoleInTransactionInput,
): Promise<IResult<Role | undefined, IRequestError>> {
  const row = await lockRoleRow(input.transaction, input);
  if (row === undefined) return ok(undefined);
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_access" });
  if (!permitted.isOk) return permitted;
  const roles = await loadRoles(context, { transaction: input.transaction, rows: [row] });
  return roles.isOk ? ok(roles.value[0]) : roles;
}
