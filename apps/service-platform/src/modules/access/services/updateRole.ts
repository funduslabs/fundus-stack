import { type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Role } from "../../../interfaces/Role.ts";
import type { UpdateRoleInput } from "../interfaces/UpdateRoleInput.ts";
import { changeRole } from "./changeRole.ts";

/**
 * Changes a role's name, description or whole set of permissions, which
 * applies to every assignee at once (`platform.role.updated`; nothing when nothing
 * changes). Needs `platform.manage_access` (`403`), the current
 * `ETag` (`412`) and every permission added or removed (`403`
 * `permission_not_held`). Built-in roles are `409` `built_in_role` as
 * `assertRoleChangeAllowed` says.
 *
 * @param context - The request.
 * @param input - The role, the request document and `If-Match`.
 * @returns The role after the change, or the refusal.
 */
export async function updateRole(
  context: RequestContext,
  input: UpdateRoleInput,
): Promise<IResult<Role, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const document = checkDocumentId({ documentId: input.document.data.id, resourceId: input.roleId });
  if (!document.isOk) return document;
  const updated = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => changeRole(context, { transaction, update: input }),
  });
  if (!updated.isOk) return updated;
  if (updated.value.changed) await applyQueuedRelationships(context, { tenantId });
  return ok(updated.value.role);
}
