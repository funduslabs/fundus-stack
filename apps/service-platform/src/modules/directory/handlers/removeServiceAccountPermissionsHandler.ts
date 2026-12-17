import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveServiceAccountPermissionsRequest } from "../interfaces/RemoveServiceAccountPermissionsRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/permissions`: takes permissions from a service account.
 */
export async function removeServiceAccountPermissionsHandler(
  context: RequestContext,
  input: RemoveServiceAccountPermissionsRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
}
