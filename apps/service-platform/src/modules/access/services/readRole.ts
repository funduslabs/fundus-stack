import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { RoleIdInput } from "../interfaces/RoleIdInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one role of the organization with its permissions. Needs
 * `platform.view_access` (`403`); a missing role is `404`.
 */
export async function readRole(context: RequestContext, input: RoleIdInput): Promise<Role> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_access" }));
  const [role] = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) =>
      orThrowHttpError(
        await loadRoles(context, {
          transaction,
          rows: await findRoleRows(transaction, { roleIds: [input.roleId] }),
        }),
      ),
  });
  if (role === undefined) throw toHttpError(notFoundError("The role"));
  return role;
}
