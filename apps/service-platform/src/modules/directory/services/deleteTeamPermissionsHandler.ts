import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteTeamPermissionsRequest } from "../interfaces/IDeleteTeamPermissionsRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/permissions`: takes permissions from a team.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team, the permissions to take and the caller's access.
 * @returns The `204` answer, or why the permissions were not taken.
 */
export async function deleteTeamPermissionsHandler(
  context: IRequestContext,
  input: IDeleteTeamPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
