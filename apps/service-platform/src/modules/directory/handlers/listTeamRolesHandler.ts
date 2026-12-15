import type { OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTeamRolesRequest } from "../interfaces/ListTeamRolesRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/roles`: the roles of a team (linkage, direct assignments only).
 */
export async function listTeamRolesHandler(
  context: RequestContext,
  input: ListTeamRolesRequest,
): Promise<OperationResult> {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "role",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
}
