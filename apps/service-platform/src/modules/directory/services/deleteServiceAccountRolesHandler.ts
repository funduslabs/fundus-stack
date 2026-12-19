import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteServiceAccountRolesRequest } from "../interfaces/IDeleteServiceAccountRolesRequest.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/roles`: takes roles from a service account.
 */
export async function deleteServiceAccountRolesHandler(
  context: IRequestContext,
  input: IDeleteServiceAccountRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
