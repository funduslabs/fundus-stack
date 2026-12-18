import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteUserPermissionsRequest } from "../interfaces/DeleteUserPermissionsRequest.ts";

/**
 * `DELETE /organization/users/{id}/relationships/permissions`: takes permissions from a user.
 */
export async function deleteUserPermissionsHandler(
  context: RequestContext,
  input: DeleteUserPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
