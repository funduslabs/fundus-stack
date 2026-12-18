import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { changeHolderAssignments } from "./changeHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { RemoveTeamRolesRequest } from "../interfaces/RemoveTeamRolesRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/roles`: takes roles from a team.
 */
export async function removeTeamRolesHandler(
  context: RequestContext,
  input: RemoveTeamRolesRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const done = await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
