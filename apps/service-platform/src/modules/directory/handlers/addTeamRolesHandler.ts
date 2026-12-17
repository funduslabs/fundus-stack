import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddTeamRolesRequest } from "../interfaces/AddTeamRolesRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/roles`: gives roles to a team, additively.
 */
export async function addTeamRolesHandler(
  context: RequestContext,
  input: AddTeamRolesRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "team", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
}
