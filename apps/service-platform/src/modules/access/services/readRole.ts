import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { RoleIdInput } from "../interfaces/RoleIdInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";

/**
 * Reads one role of the organization with its permissions. Needs
 * `platform.view_access` (`403`); a missing role is `404`.
 */
export async function readRole(context: RequestContext, input: RoleIdInput): Promise<Role> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.view_access" });
  const [role] = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) =>
      loadRoles(context, {
        transaction,
        rows: await findRoleRows(transaction, { roleIds: [input.roleId] }),
      }),
  });
  if (role === undefined) throw notFoundError("The role");
  return role;
}
