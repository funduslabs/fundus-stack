import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteServiceAccountPermissionsRequest } from "../interfaces/DeleteServiceAccountPermissionsRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/permissions`: takes permissions from a service account.
 */
export async function deleteServiceAccountPermissionsHandler(
  context: RequestContext,
  input: DeleteServiceAccountPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
