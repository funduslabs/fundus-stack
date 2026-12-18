import { toHttpError, type ListPage } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findTenantPermission } from "../../../services/findTenantPermission.ts";
import { readAssigneePage } from "./readAssigneePage.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists who was given a permission directly, not through roles. Needs
 * `platform.view_access` (`403`); a permission that is not in the
 * tenant's catalogue is `404`.
 */
export async function listPermissionAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<ListPage<Assignment>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_access" }));
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (
        orThrowHttpError(
          await findTenantPermission(context, { transaction, permissionId: input.targetId }),
        ) === undefined
      ) {
        throw toHttpError(notFoundError("The permission"));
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
