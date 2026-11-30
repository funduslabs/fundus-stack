import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { hasTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { ListAssigneesInput } from "../interfaces/ListAssigneesInput.ts";
import { findCatalogPermission } from "./findCatalogPermission.ts";
import { readAssigneePage } from "./readAssigneePage.ts";

/**
 * Lists who was given a permission directly, not through roles. Needs
 * `platform.view_access`; an unknown or denied permission is `404`.
 */
export async function listPermissionAssignees(
  context: RequestContext,
  input: ListAssigneesInput,
): Promise<ListPage<Assignment>> {
  const tenantId = requestTenantOf(context).id;
  const visible = await hasTenantPermission(context, { permission: "platform.view_access" });
  if (!visible || findCatalogPermission(input.targetId) === undefined) throw notFoundError("The permission");
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readAssigneePage(context, {
        transaction,
        kind: "permission",
        targetId: input.targetId,
        query: input.query,
      }),
  });
}
