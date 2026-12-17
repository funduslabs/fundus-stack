import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddUserRolesRequest } from "../interfaces/AddUserRolesRequest.ts";

/**
 * `POST /organization/users/{id}/relationships/roles`: gives roles to a user, additively.
 */
export async function addUserRolesHandler(
  context: RequestContext,
  input: AddUserRolesRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
}
