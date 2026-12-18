import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RemoveServiceAccountRolesRequest } from "../interfaces/RemoveServiceAccountRolesRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/roles`: takes roles from a service account.
 */
export async function removeServiceAccountRolesHandler(
  context: RequestContext,
  input: RemoveServiceAccountRolesRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
