import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteUserRolesRequest } from "../interfaces/IDeleteUserRolesRequest.ts";

/**
 * `DELETE /organization/users/{id}/relationships/roles`: takes roles from a user.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the user, the roles to take and the caller's access.
 * @returns The `204` answer, or why the roles were not taken.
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
