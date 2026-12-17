import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveTeamPermissionsRequest } from "../interfaces/RemoveTeamPermissionsRequest.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/permissions`: takes permissions from a team.
 */
export async function removeTeamPermissionsHandler(
  context: RequestContext,
  input: RemoveTeamPermissionsRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
}
