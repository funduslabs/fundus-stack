import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteUserRolesRequest } from "../interfaces/IDeleteUserRolesRequest.ts";

/**
 * `DELETE /organization/users/{id}/relationships/roles`: takes roles from a user.
 */
export async function deleteUserRolesHandler(
  context: IRequestContext,
  input: IDeleteUserRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
