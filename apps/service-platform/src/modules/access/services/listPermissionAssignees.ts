import type { ListPage } from "@fundusstack/server";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import { readAssigneePage } from "./readAssigneePage.ts";

/**
 * Lists who was given a permission directly, not through roles. Needs
 * `platform.view_access` (`403`); a permission that is not in the
 * tenant's catalogue is `404`.
 */
export async function listPermissionAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<ListPage<Assignment>> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.view_access" });
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (
        (await findTenantPermission(context, { transaction, permissionId: input.targetId })) === undefined
      ) {
        throw notFoundError("The permission");
      }
      return readAssigneePage(context, {
        transaction,
        kind: "permission",
        targetId: input.targetId,
        query: input.query,
      });
    },
  });
}
