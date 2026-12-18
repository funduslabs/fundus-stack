import { err, type IResult } from "@fundusstack/core";
import type { IListPage, IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import { readAssigneePage } from "./readAssigneePage.ts";

/**
 * Lists who was given a permission directly, not through roles. Needs
 * `platform.view_access` (`403`); a permission that is not in the
 * tenant's catalogue is `404`.
 *
 * @param context - The request.
 * @param input - The permission and the query.
 * @returns The page of assignments, or why it cannot be read.
 */
export async function listPermissionAssignees(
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
      const permission = await findTenantPermission(context, { transaction, permissionId: input.targetId });
      if (!permission.isOk) return permission;
      if (permission.value === undefined) return err(notFoundError("The permission"));
      return readAssigneePage(context, {
        transaction,
        kind: "permission",
        targetId: input.targetId,
        query: input.query,
      });
    },
  });
}
