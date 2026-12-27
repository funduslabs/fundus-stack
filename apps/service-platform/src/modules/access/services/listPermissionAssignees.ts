import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IListPage, IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { IListAssignees } from "../interfaces/IListAssignees.ts";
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
  context: IRequestContext,
  input: IListAssignees,
): Promise<IResult<IListPage<IAssignment>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.view_access" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<IListPage<IAssignment>, IRequestError>> => {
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
