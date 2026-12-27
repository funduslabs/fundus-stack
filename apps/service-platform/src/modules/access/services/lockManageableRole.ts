import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import type { ILockManageableRoleArgs } from "../interfaces/ILockManageableRoleArgs.ts";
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
  context: IRequestContext,
  input: ILockManageableRoleArgs,
): Promise<IResult<IRole | undefined, IRequestError>> {
  const row = await lockRoleRow(input.transaction, input);
  if (row === undefined) return ok(undefined);
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_access" });
  if (!permitted.isOk) return permitted;
  const roles = await loadRoles(context, { transaction: input.transaction, rows: [row] });
  return roles.isOk ? ok(roles.value[0]) : roles;
}
