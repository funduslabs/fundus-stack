import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RemoveUserRolesRequest } from "../interfaces/RemoveUserRolesRequest.ts";

/**
 * `DELETE /organization/users/{id}/relationships/roles`: takes roles from a user.
 */
export async function removeUserRolesHandler(
  context: RequestContext,
  input: RemoveUserRolesRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
