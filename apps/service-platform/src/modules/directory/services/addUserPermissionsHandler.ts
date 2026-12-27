import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddUserPermissionsRequest } from "../interfaces/IAddUserPermissionsRequest.ts";

/**
 * `POST /organization/users/{id}/relationships/permissions`: gives permissions to a user, additively.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the user, the permissions to give and the caller's access.
 * @returns The `204` answer, or why the permissions were not given.
 */
export async function addUserPermissionsHandler(
  context: IRequestContext,
  input: IAddUserPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
