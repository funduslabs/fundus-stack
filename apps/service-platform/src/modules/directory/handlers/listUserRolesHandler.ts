import type { OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserRolesRequest } from "../interfaces/ListUserRolesRequest.ts";

/**
 * `GET /organization/users/{id}/relationships/roles`: the roles of a user (linkage, direct assignments only).
 */
export async function listUserRolesHandler(
  context: RequestContext,
  input: ListUserRolesRequest,
): Promise<OperationResult> {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "role",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
}
