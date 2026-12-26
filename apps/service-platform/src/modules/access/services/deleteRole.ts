import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteRoleArgs } from "../interfaces/IDeleteRoleArgs.ts";
import { removeRole } from "./removeRole.ts";

/**
 * Deletes a custom role with all its assignments (`platform.role.unassigned` for
 * each) and SpiceDB relationships, and emits `platform.role.deleted`. Needs
 * `platform.manage_access` (`403`), the current `ETag` (`412`) and
 * every permission of the role (`403` `permission_not_held`); built-in
 * roles are `409` `built_in_role`.
 *
 * @param context - The request.
 * @param input - The role and `If-Match`.
 * @returns Nothing, or the refusal.
 */
export async function deleteRole(
  context: IRequestContext,
  input: IDeleteRoleArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => removeRole(context, { transaction, deletion: input }),
  });
  if (!deleted.isOk) return deleted;
  await applyQueuedRelationships(context, { tenantId });
  return deleted;
}
