import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddServiceAccountRolesRequest } from "../interfaces/AddServiceAccountRolesRequest.ts";

/**
 * `POST /organization/service-accounts/{id}/relationships/roles`: gives roles to a service account, additively.
 */
export async function addServiceAccountRolesHandler(
  context: RequestContext,
  input: AddServiceAccountRolesRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
}
