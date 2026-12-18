import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AddUserRolesRequest } from "../interfaces/AddUserRolesRequest.ts";

/**
 * `POST /organization/users/{id}/relationships/roles`: gives roles to a user, additively.
 */
export async function addUserRolesHandler(
  context: RequestContext,
  input: AddUserRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
