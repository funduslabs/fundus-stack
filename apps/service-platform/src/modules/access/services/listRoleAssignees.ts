import type { ListPage } from "@fundusstack/server";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { readAssigneePage } from "./readAssigneePage.ts";

/**
 * Lists who holds a role directly: users, teams and service accounts. The
 * built-in `member` lists nobody, since every active user holds it. Needs
 * `platform.view_access` (`403`); a missing role is `404`.
 */
export async function listRoleAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<ListPage<Assignment>> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.view_access" });
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const [role] = await findRoleRows(transaction, { roleIds: [input.targetId] });
      if (role === undefined) throw notFoundError("The role");
      return readAssigneePage(context, { transaction, kind: "role", targetId: role.id, query: input.query });
    },
  });
}
