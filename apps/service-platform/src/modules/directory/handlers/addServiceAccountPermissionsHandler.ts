import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddServiceAccountPermissionsRequest } from "../interfaces/AddServiceAccountPermissionsRequest.ts";

/**
 * `POST /organization/service-accounts/{id}/relationships/permissions`: gives permissions to a service account, additively.
 */
export async function addServiceAccountPermissionsHandler(
  context: RequestContext,
  input: AddServiceAccountPermissionsRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
}
