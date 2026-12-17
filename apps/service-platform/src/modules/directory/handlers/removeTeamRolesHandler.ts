import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveTeamRolesRequest } from "../interfaces/RemoveTeamRolesRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/roles`: takes roles from a team.
 */
export async function removeTeamRolesHandler(
  context: RequestContext,
  input: RemoveTeamRolesRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
}
