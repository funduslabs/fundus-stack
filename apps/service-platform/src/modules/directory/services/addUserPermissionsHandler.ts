import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AddUserPermissionsRequest } from "../interfaces/AddUserPermissionsRequest.ts";

/**
 * `POST /organization/users/{id}/relationships/permissions`: gives permissions to a user, additively.
 */
export async function addUserPermissionsHandler(
  context: RequestContext,
  input: AddUserPermissionsRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
