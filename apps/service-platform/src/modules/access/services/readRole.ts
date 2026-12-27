import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import type { IRoleId } from "../interfaces/IRoleId.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";

/**
 * Reads one role of the organization with its permissions. Needs
 * `platform.view_access` (`403`); a missing role is `404`.
 *
 * @param context - The request.
 * @param input - The role.
 * @returns The role, or why it cannot be read.
 */
export async function readRole(
  context: IRequestContext,
  input: IRoleId,
): Promise<IResult<IRole, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.view_access" });
  if (!permitted.isOk) return permitted;
  const roles = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) =>
      loadRoles(context, { transaction, rows: await findRoleRows(transaction, { roleIds: [input.roleId] }) }),
  });
  if (!roles.isOk) return roles;
  const [role] = roles.value;
  return role === undefined ? err(notFoundError("The role")) : ok(role);
}
