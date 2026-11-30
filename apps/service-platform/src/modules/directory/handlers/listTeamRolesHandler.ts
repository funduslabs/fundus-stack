import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";

/**
 * `GET /organization/teams/{id}/relationships/roles`: the roles of a team (linkage, direct assignments only).
 */
export const listTeamRolesHandler: OperationHandler<"listTeamRoles"> = async (context, input) => {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "role",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
};
