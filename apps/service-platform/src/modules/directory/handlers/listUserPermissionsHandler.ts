import type { OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserPermissionsRequest } from "../interfaces/ListUserPermissionsRequest.ts";

/**
 * `GET /organization/users/{id}/relationships/permissions`: the permissions given to a user (linkage, direct assignments only).
 */
export async function listUserPermissionsHandler(
  context: RequestContext,
  input: ListUserPermissionsRequest,
): Promise<OperationResult> {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "permission",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
}
