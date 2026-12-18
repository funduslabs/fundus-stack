import { toHttpError, type ListPage } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { readAssigneePage } from "./readAssigneePage.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists who holds a role directly: users, teams and service accounts. The
 * built-in `member` lists nobody, since every active user holds it. Needs
 * `platform.view_access` (`403`); a missing role is `404`.
 */
export async function listRoleAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<ListPage<Assignment>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_access" }));
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const [role] = await findRoleRows(transaction, { roleIds: [input.targetId] });
      if (role === undefined) throw toHttpError(notFoundError("The role"));
      return readAssigneePage(context, { transaction, kind: "role", targetId: role.id, query: input.query });
    },
  });
}
