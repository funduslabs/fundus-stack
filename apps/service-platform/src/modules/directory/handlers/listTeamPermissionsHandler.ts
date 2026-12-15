import type { OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTeamPermissionsRequest } from "../interfaces/ListTeamPermissionsRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/permissions`: the permissions given to a team (linkage, direct assignments only).
 */
export async function listTeamPermissionsHandler(
  context: RequestContext,
  input: ListTeamPermissionsRequest,
): Promise<OperationResult> {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "permission",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
}
