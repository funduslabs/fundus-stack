import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteTeamPermissionsRequest } from "../interfaces/DeleteTeamPermissionsRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/permissions`: takes permissions from a team.
 */
export async function deleteTeamPermissionsHandler(
  context: RequestContext,
  input: DeleteTeamPermissionsRequest,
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
