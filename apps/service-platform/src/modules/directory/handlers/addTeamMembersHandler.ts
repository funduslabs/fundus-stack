import type { OperationResult } from "@fundusstack/server";
import { addTeamMembers } from "../services/addTeamMembers.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddTeamMembersRequest } from "../interfaces/AddTeamMembersRequest.ts";

/**
 * `POST /organization/teams/{id}/relationships/members`: adds members.
 */
export async function addTeamMembersHandler(
  context: RequestContext,
  input: AddTeamMembersRequest,
): Promise<OperationResult> {
  await addTeamMembers(context, {
    access: input.access,
    teamId: input.path.id,
    document: input.body,
  });
  return { status: 204 };
}
