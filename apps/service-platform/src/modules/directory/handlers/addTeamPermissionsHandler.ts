import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddTeamPermissionsRequest } from "../interfaces/AddTeamPermissionsRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/permissions`: gives permissions to a team, additively.
 */
export async function addTeamPermissionsHandler(
  context: RequestContext,
  input: AddTeamPermissionsRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
}
