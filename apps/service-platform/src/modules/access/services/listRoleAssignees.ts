import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { hasTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findRoleRows } from "../repositories/findRoleRows.ts";
import { readAssigneePage } from "./readAssigneePage.ts";

/**
 * Lists who holds a role directly: users, teams and service accounts. The
 * built-in `member` lists nobody, since every active user holds it. Needs
 * `platform.view_access`; a missing or denied role is `404`.
 */
export async function listRoleAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<ListPage<Assignment>> {
  const tenantId = requestTenantOf(context).id;
  if (!(await hasTenantPermission(context, { permission: "platform.view_access" }))) {
    throw notFoundError("The role");
  }
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const [role] = await findRoleRows(transaction, { roleIds: [input.targetId] });
      if (role === undefined) throw notFoundError("The role");
      return readAssigneePage(context, { transaction, kind: "role", targetId: role.id, query: input.query });
    },
  });
}
