import { err, type IResult } from "@fundusstack/core";
import type { IListPage, IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { readAssigneePage } from "./readAssigneePage.ts";

/**
 * Lists who holds a role directly: users, teams and service accounts. The
 * built-in `member` lists nobody, since every active user holds it. Needs
 * `platform.view_access` (`403`); a missing role is `404`.
 *
 * @param context - The request.
 * @param input - The role and the query.
 * @returns The page of assignments, or why it cannot be read.
 */
export async function listRoleAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<IResult<IListPage<Assignment>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.view_access" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<IListPage<Assignment>, IRequestError>> => {
      const [role] = await findRoleRows(transaction, { roleIds: [input.targetId] });
      if (role === undefined) return err(notFoundError("The role"));
      return readAssigneePage(context, { transaction, kind: "role", targetId: role.id, query: input.query });
    },
  });
}
