import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveServiceAccountRolesRequest } from "../interfaces/RemoveServiceAccountRolesRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/roles`: takes roles from a service account.
 */
export async function removeServiceAccountRolesHandler(
  context: RequestContext,
  input: RemoveServiceAccountRolesRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
}
